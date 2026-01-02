 let peerConnection;
        let localStream;
        let remoteStream;

        // STUN servers configuration
        let servers = {
            iceServers: [
                {
                    urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302']
                }
            ]
        };

        // Initialize - Get user media
        let init = async () => {
            try {
                localStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });

                document.getElementById('user-1').srcObject = localStream;
                console.log('✅ Local stream initialized');
            } catch (error) {
                console.error('❌ Error accessing media devices:', error);
                alert('Error accessing camera/microphone. Please allow permissions and refresh.');
            }
        };

        // Create Offer (Person A - Caller)
        let createOffer = async () => {
            try {
                console.log('Creating offer...');
                
                peerConnection = new RTCPeerConnection(servers);

                remoteStream = new MediaStream();
                document.getElementById('user-2').srcObject = remoteStream;

                localStream.getTracks().forEach((track) => {
                    peerConnection.addTrack(track, localStream);
                });

                peerConnection.ontrack = (event) => {
                    event.streams[0].getTracks().forEach((track) => {
                        remoteStream.addTrack(track);
                    });
                };

                peerConnection.onicecandidate = (event) => {
                    if (event.candidate) {
                        console.log('ICE candidate found:', event.candidate);
                        document.getElementById('offer-sdp').value = 
                            JSON.stringify(peerConnection.localDescription);
                    } else {
                        console.log('✅ All ICE candidates gathered');
                    }
                };

                peerConnection.onconnectionstatechange = () => {
                    console.log('Connection state:', peerConnection.connectionState);
                };

                let offer = await peerConnection.createOffer();
                await peerConnection.setLocalDescription(offer);

                document.getElementById('offer-sdp').value = JSON.stringify(offer);
                console.log('✅ Offer created');
                
                alert('Offer created! Wait 2 seconds for ICE candidates to finish gathering, then click "Copy Offer".');
            } catch (error) {
                console.error('❌ Error creating offer:', error);
                alert('Error creating offer: ' + error.message);
            }
        };

        // Create Answer (Person B - Receiver)
        let createAnswer = async () => {
            try {
                console.log('Creating answer...');
                
                // Get offer from the INPUT textarea (not the display textarea)
                let offerText = document.getElementById('offer-input').value.trim();
                
                if (!offerText) {
                    alert('❌ Please paste the offer from Person A in the text box first!');
                    return;
                }

                console.log('Received offer:', offerText.substring(0, 50) + '...');

                peerConnection = new RTCPeerConnection(servers);

                remoteStream = new MediaStream();
                document.getElementById('user-2').srcObject = remoteStream;

                localStream.getTracks().forEach((track) => {
                    peerConnection.addTrack(track, localStream);
                });

                peerConnection.ontrack = (event) => {
                    event.streams[0].getTracks().forEach((track) => {
                        remoteStream.addTrack(track);
                    });
                };

                peerConnection.onicecandidate = (event) => {
                    if (event.candidate) {
                        console.log('ICE candidate found:', event.candidate);
                        document.getElementById('answer-sdp').value = 
                            JSON.stringify(peerConnection.localDescription);
                    } else {
                        console.log('✅ All ICE candidates gathered');
                    }
                };

                peerConnection.onconnectionstatechange = () => {
                    console.log('Connection state:', peerConnection.connectionState);
                };

                let offer = JSON.parse(offerText);
                await peerConnection.setRemoteDescription(offer);
                console.log('✅ Remote description set');

                let answer = await peerConnection.createAnswer();
                await peerConnection.setLocalDescription(answer);

                document.getElementById('answer-sdp').value = JSON.stringify(answer);
                console.log('✅ Answer created');
                
                alert('Answer created! Wait 2 seconds for ICE candidates to finish gathering, then click "Copy Answer".');
            } catch (error) {
                console.error('❌ Error creating answer:', error);
                alert('Error creating answer: ' + error.message + '\n\nMake sure you pasted a valid offer!');
            }
        };

        // Add Answer (Person A - Complete connection)
        let addAnswer = async () => {
            try {
                console.log('Adding answer...');
                
                // Get answer from the INPUT textarea
                let answerText = document.getElementById('answer-input').value.trim();
                
                if (!answerText) {
                    alert('❌ Please paste the answer from Person B in the text box first!');
                    return;
                }

                console.log('Received answer:', answerText.substring(0, 50) + '...');

                let answer = JSON.parse(answerText);

                if (!peerConnection.currentRemoteDescription) {
                    await peerConnection.setRemoteDescription(answer);
                    console.log('✅ Answer added successfully');
                    alert('✅ Connection established! You should now see the remote video.');
                } else {
                    alert('❌ Remote description already set!');
                }
            } catch (error) {
                console.error('❌ Error adding answer:', error);
                alert('Error adding answer: ' + error.message + '\n\nMake sure you pasted a valid answer!');
            }
        };

        // Copy to clipboard functions
        document.getElementById('copy-offer').addEventListener('click', () => {
            let offerText = document.getElementById('offer-sdp').value;
            if (!offerText) {
                alert('❌ No offer to copy! Create offer first.');
                return;
            }
            navigator.clipboard.writeText(offerText);
            alert('✅ Offer copied to clipboard! Send this to Person B.');
        });

        document.getElementById('copy-answer').addEventListener('click', () => {
            let answerText = document.getElementById('answer-sdp').value;
            if (!answerText) {
                alert('❌ No answer to copy! Create answer first.');
                return;
            }
            navigator.clipboard.writeText(answerText);
            alert('✅ Answer copied to clipboard! Send this back to Person A.');
        });

        // Initialize on page load
        init();

        // Event listeners
        document.getElementById('create-offer').addEventListener('click', createOffer);
        document.getElementById('create-answer').addEventListener('click', createAnswer);
        document.getElementById('add-answer').addEventListener('click', addAnswer);
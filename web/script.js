document.addEventListener('DOMContentLoaded', () => {
    const fileInputGroup = document.getElementById('fileInputGroup');
    const hexInputGroup = document.getElementById('hexInputGroup');
    const inputRadios = document.querySelectorAll('input[name="inputType"]');
    const hexInput = document.getElementById('hexInput');

    const fileInput = document.getElementById('fileInput');
    const sizeInput = document.getElementById('sizeInput');
    const loopYInput = document.getElementById('loopYInput');
    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const canvas = document.getElementById('canvas');
    const statusMsg = document.getElementById('status');
    const ctx = canvas.getContext('2d');

    let currentFileBytes = null;
    let fileName = '';

    // Fix for browser caching inputs on refresh
    document.querySelector('input[name="inputType"][value="file"]').checked = true;
    fileInput.value = '';
    hexInput.value = '';
    sizeInput.value = '512';
    loopYInput.checked = false;
    fileInputGroup.classList.remove('hidden');
    hexInputGroup.classList.add('hidden');
    statusMsg.textContent = 'Upload a file and click Generate';
    generateBtn.classList.remove('pulse');

    inputRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'file') {
                fileInputGroup.classList.remove('hidden');
                hexInputGroup.classList.add('hidden');

                if (currentFileBytes) {
                    statusMsg.textContent = `${fileName} loaded (${currentFileBytes.length} bytes)`;
                    generateBtn.classList.add('pulse');
                } else {
                    statusMsg.textContent = 'Upload a file and click Generate';
                    generateBtn.classList.remove('pulse');
                }
            } else {
                fileInputGroup.classList.add('hidden');
                hexInputGroup.classList.remove('hidden');

                statusMsg.textContent = 'Enter hex code and click Generate';
                if (hexInput.value.trim().length > 0) {
                    generateBtn.classList.add('pulse');
                } else {
                    generateBtn.classList.remove('pulse');
                }
            }
        });
    });

    hexInput.addEventListener('input', () => {
        if (hexInput.value.trim().length > 0) {
            generateBtn.classList.add('pulse');
        } else {
            generateBtn.classList.remove('pulse');
        }
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        fileName = file.name;
        statusMsg.textContent = `Reading ${fileName}...`;

        const reader = new FileReader();
        reader.onload = (event) => {
            const buffer = event.target.result;
            currentFileBytes = new Uint8Array(buffer);
            statusMsg.textContent = `${fileName} loaded (${currentFileBytes.length} bytes)`;
            generateBtn.classList.add('pulse');
        };
        reader.onerror = () => {
            statusMsg.textContent = 'Error reading file!';
            statusMsg.style.color = '#ef4444';
        };
        reader.readAsArrayBuffer(file);
    });

    generateBtn.addEventListener('click', () => {
        let bytesToUse = currentFileBytes;
        const currentInputType = document.querySelector('input[name="inputType"]:checked')?.value || 'file';

        if (currentInputType === 'hex') {
            const hexInputText = hexInput.value;
            const hexStr = hexInputText.replace(/[^0-9a-fA-F]/g, '');

            if (hexInputText.length > 0 && hexStr.length !== hexInputText.replace(/\s+/g, '').length) {
                alert('Invalid characters detected. Only hexadecimal characters (0-9, A-F) and spaces are allowed.');
                return;
            }

            if (hexStr.length === 0) {
                alert('Please enter valid hexadecimal code.');
                return;
            }

            const bytesArray = [];
            for (let i = 0; i < hexStr.length; i += 2) {
                bytesArray.push(parseInt(hexStr.substr(i, 2), 16));
            }
            bytesToUse = new Uint8Array(bytesArray);
            fileName = "hex_input";
        } else if (!currentFileBytes || currentFileBytes.length === 0) {
            alert('Please select a valid binary file first.');
            return;
        }

        generateBtn.classList.remove('pulse');
        generateBtn.textContent = 'Generating...';
        generateBtn.disabled = true;

        // Use setTimeout to allow UI to update to "Generating..."
        setTimeout(() => {
            try {
                generateImage(bytesToUse);
            } catch (error) {
                console.error(error);
                statusMsg.textContent = 'Error generating image.';
                statusMsg.style.color = '#ef4444';
            } finally {
                generateBtn.textContent = 'Generate Image';
                generateBtn.disabled = false;
            }
        }, 50);
    });

    downloadBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        const outputName = fileName ? fileName.replace(/\.[^/.]+$/, "") + ".png" : "fcam_output.png";
        link.download = outputName;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });

    function generateImage(bytes) {
        const size = parseInt(sizeInput.value, 10);
        if (isNaN(size) || size <= 0) {
            alert('Size must be a valid positive integer.');
            return;
        }

        const loopY = loopYInput.checked;
        const len = bytes.length;

        canvas.width = size;
        canvas.height = size;

        const imgData = ctx.createImageData(size, size);
        const data = imgData.data;

        let byteIdx = 0;

        if (!loopY) {
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    const r = bytes[byteIdx % len];
                    byteIdx++;
                    const g = bytes[byteIdx % len];
                    byteIdx++;
                    const b = bytes[byteIdx % len];
                    byteIdx++;

                    const pixelIdx = (y * size + x) * 4;
                    data[pixelIdx] = r;
                    data[pixelIdx + 1] = g;
                    data[pixelIdx + 2] = b;
                    data[pixelIdx + 3] = 255; // Alpha channel
                }
            }
        } else {
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const r = bytes[byteIdx % len];
                    byteIdx++;
                    const g = bytes[byteIdx % len];
                    byteIdx++;
                    const b = bytes[byteIdx % len];
                    byteIdx++;

                    const pixelIdx = (y * size + x) * 4;
                    data[pixelIdx] = r;
                    data[pixelIdx + 1] = g;
                    data[pixelIdx + 2] = b;
                    data[pixelIdx + 3] = 255; // Alpha channel
                }
            }
        }

        ctx.putImageData(imgData, 0, 0);

        canvas.classList.add('visible');
        statusMsg.classList.add('hidden');
        downloadBtn.classList.remove('hidden');
    }
});

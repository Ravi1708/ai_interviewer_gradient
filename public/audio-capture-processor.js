/**
 * AudioWorklet processor for capturing microphone input.
 * Runs off the main thread to avoid frame drops under UI load.
 *
 * Posts Float32Array audio data to the main thread via port.postMessage.
 */
class CaptureProcessor extends AudioWorkletProcessor {
	process(inputs) {
		const input = inputs[0]?.[0];
		if (input && input.length > 0) {
			// Copy the data since the buffer is reused by the audio thread
			this.port.postMessage({ audioData: new Float32Array(input) });
		}
		return true;
	}
}

registerProcessor("capture-processor", CaptureProcessor);

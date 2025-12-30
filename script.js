// 1. Frequency Map
function getFrequency(text) {
    const freq = {};
    for (let char of text) {
        freq[char] = (freq[char] || 0) + 1;
    }
    return freq;
}

// 2. Min Heap Class
class MinHeap {
    constructor() {
        this.heap = [];
    }

    insert(node) {
        this.heap.push(node);
        this.bubbleUp();
    }

    bubbleUp() {
        let index = this.heap.length - 1;
        while (index > 0) {
            let parent = Math.floor((index - 1) / 2);
            if (this.heap[parent].freq <= this.heap[index].freq) break;
            [this.heap[parent], this.heap[index]] =
                [this.heap[index], this.heap[parent]];
            index = parent;
        }
    }

    extractMin() {
        if (this.heap.length === 1) return this.heap.pop();
        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.sinkDown();
        return min;
    }

    sinkDown() {
        let index = 0;
        while (true) {
            let left = 2 * index + 1;
            let right = 2 * index + 2;
            let smallest = index;

            if (left < this.heap.length &&
                this.heap[left].freq < this.heap[smallest].freq)
                smallest = left;

            if (right < this.heap.length &&
                this.heap[right].freq < this.heap[smallest].freq)
                smallest = right;

            if (smallest === index) break;
            [this.heap[index], this.heap[smallest]] =
                [this.heap[smallest], this.heap[index]];
            index = smallest;
        }
    }
}

// 3. Build Huffman Tree
function buildHuffmanTree(freqMap) {
    const heap = new MinHeap();

    for (let char in freqMap) {
        heap.insert({ char, freq: freqMap[char], left: null, right: null });
    }

    while (heap.heap.length > 1) {
        const left = heap.extractMin();
        const right = heap.extractMin();
        heap.insert({
            char: null,
            freq: left.freq + right.freq,
            left,
            right
        });
    }
    return heap.extractMin();
}

// 4. Generate Codes
function generateCodes(node, code, codes) {
    if (!node) return;
    if (node.char !== null) {
        codes[node.char] = code;
    }
    generateCodes(node.left, code + "0", codes);
    generateCodes(node.right, code + "1", codes);
}

// 5. Compression & Decompression
let huffmanTree;
let huffmanCodes = {};

function compressText() {
    const text = document.getElementById("inputText").value;
    if (!text) return;

    const freq = getFrequency(text);
    huffmanTree = buildHuffmanTree(freq);
    huffmanCodes = {};
    generateCodes(huffmanTree, "", huffmanCodes);

    let encoded = "";
    for (let char of text) {
        encoded += huffmanCodes[char];
    }

    document.getElementById("compressedText").value = encoded;

    const originalBits = text.length * 8;
    const compressedBits = encoded.length;
    const ratio = (originalBits / compressedBits).toFixed(2);

    document.getElementById("stats").innerText =
        `Original Size: ${originalBits} bits | Compressed Size: ${compressedBits} bits | Compression Ratio: ${ratio}`;
}

function decompressText() {
    const encoded = document.getElementById("compressedText").value;
    let result = "";
    let node = huffmanTree;

    for (let bit of encoded) {
        node = bit === "0" ? node.left : node.right;
        if (node.char !== null) {
            result += node.char;
            node = huffmanTree;
        }
    }
    document.getElementById("decompressedText").value = result;
}

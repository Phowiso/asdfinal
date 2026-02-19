class TrieNode {
    constructor() {
        this.kids = {};
        this.end = false;
        this.cnt = 0;
        this.word = null;
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    add(word, freq = 1) {
        let node = this.root;
        for (let c of word) {
            if (!node.kids[c]) node.kids[c] = new TrieNode();
            node = node.kids[c];
        }
        node.end = true;
        node.cnt += freq;
        node.word = word;
    }

    getTop5(prefix) {
        let node = this.root;
        for (let c of prefix) {
            if (!node.kids[c]) return [];
            node = node.kids[c];
        }

        let heap = []; 
        let res = [];

        function go(cur) {
            if (cur.end && cur.word) {
                heap.push({w: cur.word, f: cur.cnt});
                
                if (heap.length > 5) {
                    heap.sort((a,b) => b.f - a.f); 
                    heap.pop();
                }
            }
            for (let child in cur.kids) {
                go(cur.kids[child]);
            }
        }

        go(node);

        heap.sort((a,b) => b.f - a.f);
        return heap.map(x => x.w);
    }
}

class PQueue {
    constructor() {
        this.q = []; 
    }

    put(pref, prio) {
        this.q.push([prio, pref]);
    }

    get() {
        if (this.q.length === 0) return null;
        
        let best = 0;
        for (let i = 1; i < this.q.length; i++) {
            if (this.q[i][0] > this.q[best][0]) best = i;
        }
        let item = this.q[best];
        this.q.splice(best, 1);
        return item[1];
    }

    empty() {
        return this.q.length === 0;
    }
}


let trie = new Trie();
let queue = new PQueue();


let dict = [
    ["apple", 10],
    ["application", 5],
    ["banana", 3],
    ["book", 8],
    ["binary", 1],
    ["bee", 7],
    ["bat", 4],
    ["ball", 2]
];

for (let [w, f] of dict) {
    trie.add(w.toLowerCase(), f);
}


queue.put("app", 1);     
queue.put("b", 0);       
queue.put("be", 1);      
queue.put("ba", 0);      

console.log("Начинаем обработку запросов (VIP быстрее!)\n");

while (!queue.empty()) {
    let pref = queue.get();
    console.log(`Запрос: "${pref}"`);
    let ans = trie.getTop5(pref);
    if (ans.length > 0) {
        console.log("  →", ans.join(", "));
    } else {
        console.log("  ничего не нашёл :(");
    }
    console.log("---");
}
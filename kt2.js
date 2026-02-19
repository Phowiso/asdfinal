class Graph {
    constructor() {
        this.edges = {}; 
        this.nodes = new Set();
    }

    addNode(node) {
        this.nodes.add(node);
        if (!this.edges[node]) this.edges[node] = [];
    }

    addDep(from, to) {
        this.addNode(from);
        this.addNode(to);
        this.edges[from].push(to); 
    }

    topoSort() {
        let visited = new Set();
        let temp = new Set();
        let order = [];

        const dfs = (node) => {
            if (temp.has(node)) return false; 
            if (visited.has(node)) return true;

            visited.add(node);
            temp.add(node);

            for (let nei of this.edges[node] || []) {
                if (!dfs(nei)) return false;
            }

            temp.delete(node);
            order.push(node);
            return true;
        };

        for (let node of this.nodes) {
            if (!visited.has(node)) {
                if (!dfs(node)) return null;
            }
        }

        return order.reverse();
    }

    hasCycle() {
        return this.topoSort() === null;
    }
}

class Analyzer {
    constructor(graph) {
        this.g = graph;
    }

    bfs(start) {
        if (!this.g.nodes.has(start)) return [];

        let queue = [[start, 0]];
        let seen = new Set();
        let levels = [];

        while (queue.length) {
            let [cur, lvl] = queue.shift();
            if (seen.has(cur)) continue;
            seen.add(cur);

            if (lvl > 0) {
                if (!levels[lvl-1]) levels[lvl-1] = [];
                levels[lvl-1].push(cur);
            }

            for (let next of this.g.edges[cur] || []) {
                if (!seen.has(next)) {
                    queue.push([next, lvl + 1]);
                }
            }
        }

        return levels;
    }

    dfs(start) {
        let res = new Set();

        const go = (node) => {
            for (let child of this.g.edges[node] || []) {
                if (!res.has(child)) {
                    res.add(child);
                    go(child);
                }
            }
        };

        for (let child of this.g.edges[start] || []) {
            if (!res.has(child)) {
                res.add(child);
                go(child);
            }
        }

        return res;
    }
}

const g = new Graph();

g.addDep("A", "B");
g.addDep("A", "C");
g.addDep("B", "D");
g.addDep("C", "D");
g.addDep("C", "E");
g.addDep("E", "B"); 

const a = new Analyzer(g);

console.log("есть цикл?", g.hasCycle() ? "да, не соберём" : "нет, норм");

let topo = g.topoSort();
if (topo) console.log("порядок:", topo.join(" → "));
else console.log("цикл, не судьба");

console.log("\nBFS от A:");
let bfsRes = a.bfs("A");
bfsRes.forEach((lev, i) => console.log(`  уровень ${i+1}:`, lev));

console.log("\nDFS от A:");
let dfsRes = a.dfs("A");
console.log("  всё что тянет:", [...dfsRes].sort().join(", "));
class TransportGraph {
    constructor() {
        this.nodes = new Set();
        this.edges = [];
        this.graph = {};
    }

    addStation(name) {
        this.nodes.add(name);
        if (!this.graph[name]) this.graph[name] = [];
    }

    addRoute(a, b, w) {
        this.addStation(a);
        this.addStation(b);
        this.edges.push([a, b, w]);
        this.graph[a].push([b, w]);
        this.graph[b].push([a, w]);
    }

    dijkstra(start) {
        let dist = {};
        for (let node of this.nodes) dist[node] = Infinity;
        dist[start] = 0;

        let heap = [[0, start]];

        while (heap.length) {
            heap.sort((x, y) => x[0] - y[0]);
            let [d, u] = heap.pop();
            if (d > dist[u]) continue;

            for (let [v, w] of this.graph[u] || []) {
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    heap.push([dist[v], v]);
                }
            }
        }
        return dist;
    }

    bellmanFord(start) {
        let dist = {};
        for (let node of this.nodes) dist[node] = Infinity;
        dist[start] = 0;

        for (let i = 0; i < this.nodes.size - 1; i++) {
            for (let [u, v, w] of this.edges) {
                if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
                if (dist[v] !== Infinity && dist[v] + w < dist[u]) dist[u] = dist[v] + w;
            }
        }

        for (let [u, v, w] of this.edges) {
            if (dist[u] !== Infinity && dist[u] + w < dist[v]) return null;
            if (dist[v] !== Infinity && dist[v] + w < dist[u]) return null;
        }
        return dist;
    }

    floydWarshall() {
        let names = [...this.nodes];
        let n = names.length;
        let idx = {};
        names.forEach((name, i) => idx[name] = i);

        let d = Array(n).fill().map(() => Array(n).fill(Infinity));
        for (let i = 0; i < n; i++) d[i][i] = 0;

        for (let [u, v, w] of this.edges) {
            let i = idx[u], j = idx[v];
            d[i][j] = Math.min(d[i][j], w);
            d[j][i] = Math.min(d[j][i], w);
        }

        for (let k = 0; k < n; k++)
            for (let i = 0; i < n; i++)
                for (let j = 0; j < n; j++)
                    if (d[i][k] + d[k][j] < d[i][j])
                        d[i][j] = d[i][k] + d[k][j];

        return {names, matrix: d};
    }
}

class NetworkOptimizer {
    constructor(graph) {
        this.g = graph;
    }

    kruskal() {
        let edges = [...this.g.edges];
        edges.sort((a, b) => a[2] - b[2]);

        let parent = {};
        for (let node of this.g.nodes) parent[node] = node;

        function find(x) {
            if (parent[x] !== x) parent[x] = find(parent[x]);
            return parent[x];
        }

        let mst = [];
        let total = 0;

        for (let [u, v, w] of edges) {
            let pu = find(u), pv = find(v);
            if (pu !== pv) {
                parent[pu] = pv;
                mst.push([u, v, w]);
                total += w;
            }
        }
        return {edges: mst, weight: total};
    }

    prim() {
        let start = [...this.g.nodes][0];
        let inMST = new Set([start]);
        let heap = [];
        let mst = [];
        let total = 0;

        for (let [to, w] of this.g.graph[start]) {
            heap.push([w, to, start]);
        }

        while (inMST.size < this.g.nodes.size && heap.length) {
            heap.sort((a, b) => a[0] - b[0]);
            let [w, u, from] = heap.shift();
            if (inMST.has(u)) continue;

            inMST.add(u);
            mst.push([from, u, w]);
            total += w;

            for (let [to, ww] of this.g.graph[u]) {
                if (!inMST.has(to)) {
                    heap.push([ww, to, u]);
                }
            }
        }
        return {edges: mst, weight: total};
    }
}

let city = new TransportGraph();

let routes = [
    ["Центр. вокзал", "Пл. Ленина", 1.2],
    ["Центр. вокзал", "Автостанция-1", 3.5],
    ["Центр. вокзал", "Вокзал-Северный", 4.0],
    ["Пл. Ленина", "Университет", 0.8],
    ["Пл. Ленина", "Парковая", 1.5],
    ["Пл. Ленина", "Автостанция-2", 3.0],
    ["Автостанция-1", "Портовая", 4.2],
    ["Университет", "Вокзал-Северный", 2.7],
    ["Университет", "Автостанция-2", 1.9],
    ["Вокзал-Северный", "Парковая", 3.3],
    ["Вокзал-Северный", "Портовая", 6.0],
    ["Автостанция-2", "Парковая", 2.5]
];

for (let r of routes) city.addRoute(r[0], r[1], r[2]);

let opt = new NetworkOptimizer(city);

console.log("Кратчайшие пути от Центр. вокзал (Дейкстра):");
let d = city.dijkstra("Центр. вокзал");
Object.keys(d).sort().forEach(s => {
    if (d[s] < Infinity) console.log(`  ${s}: ${d[s]} км`);
});

console.log("\nМинимальное остовное дерево (Крускал):");
let mst = opt.kruskal();
mst.edges.forEach(e => console.log(`  ${e[0]} — ${e[1]} (${e[2]} км)`));
console.log(`Всего: ${mst.weight} км`);

console.log("\nПрим даёт тот же вес:", opt.prim().weight, "км");

let fw = city.floydWarshall();
let from = "Центр. вокзал";
let to = "Портовая";
let i = fw.names.indexOf(from);
let j = fw.names.indexOf(to);
console.log(`\n${from} → ${to} = ${fw.matrix[i][j].toFixed(1)} км (Флойд-Уоршелл)`);
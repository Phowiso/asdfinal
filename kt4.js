class InvestmentOptimizer {

    max_profit_1d(stocks, budget) {
        let n = stocks.length;
        let dp = new Array(budget + 1).fill(0);
        let track = Array(budget + 1).fill().map(() => []);

        for (let i = 0; i < n; i++) {
            let [cost, profit] = stocks[i];
            for (let b = budget; b >= cost; b--) {
                if (dp[b - cost] + profit > dp[b]) {
                    dp[b] = dp[b - cost] + profit;
                    track[b] = [...track[b - cost], i];
                }
            }
        }

        let best = 0;
        for (let b = 1; b <= budget; b++) {
            if (dp[b] > dp[best]) best = b;
        }

        let selected = track[best].map(idx => stocks[idx]);
        return { profit: dp[best], selected, usedBudget: best };
    }

    max_profit_2d(stocks, bondRatePercent, totalBudget, maxRiskPercent) {
        let maxStock = Math.floor(totalBudget * maxRiskPercent / 100);
        let n = stocks.length;

        let dp = Array(n + 1).fill().map(() => Array(maxStock + 1).fill(0));

        for (let i = 1; i <= n; i++) {
            let [cost, profit] = stocks[i - 1];
            for (let money = 0; money <= maxStock; money++) {
                dp[i][money] = dp[i - 1][money];
                if (money >= cost) {
                    dp[i][money] = Math.max(dp[i][money], dp[i - 1][money - cost] + profit);
                }
            }
        }

        let bestStockMoney = 0;
        for (let m = 0; m <= maxStock; m++) {
            if (dp[n][m] > dp[n][bestStockMoney]) bestStockMoney = m;
        }

        let stockProfit = dp[n][bestStockMoney];
        let bondMoney = totalBudget - bestStockMoney;
        let bondProfit = bondMoney * (bondRatePercent / 100);
        let totalProfit = stockProfit + bondProfit;

        return {
            totalProfit: Math.round(totalProfit * 100) / 100,
            stocksAmount: bestStockMoney,
            bondsAmount: bondMoney,
            stockProfit,
            bondProfit: Math.round(bondProfit * 100) / 100
        };
    }
}

let opt = new InvestmentOptimizer();

let stocks = [
    [100, 10],
    [200, 30],
    [150, 20]
];

console.log("1. Только акции, бюджет 300:");
let r1 = opt.max_profit_1d(stocks, 300);
console.log("Прибыль:", r1.profit);
console.log("Акции:", r1.selected.map(s => `(${s[0]},${s[1]})`).join(" "));
console.log();

console.log("2. Акции + облигации 5%, бюджет 300, риск ≤50%:");
let r2 = opt.max_profit_2d(stocks, 5, 300, 50);
console.log("В акции:", r2.stocksAmount);
console.log("В облигации:", r2.bondsAmount);
console.log("Прибыль от акций:", r2.stockProfit);
console.log("Прибыль от облигаций:", r2.bondProfit);
console.log("Общая прибыль:", r2.totalProfit);
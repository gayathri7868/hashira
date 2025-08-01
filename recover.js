const fs = require("fs");

const data = JSON.parse(fs.readFileSync("data2.json", "utf-8"));
const n = data.keys.n;
const k = data.keys.k;

class Fraction {
    constructor(numerator, denominator = 1n) {
        if (typeof numerator === 'number') numerator = BigInt(numerator);
        if (typeof denominator === 'number') denominator = BigInt(denominator);
        const gcdVal = Fraction.gcd(numerator, denominator);
        this.num = numerator / gcdVal;
        this.den = denominator / gcdVal;
        if (this.den < 0n) {
            this.num = -this.num;
            this.den = -this.den;
        }
    }

    static gcd(a, b) {
        while (b !== 0n) [a, b] = [b, a % b];
        return a < 0n ? -a : a;
    }

    add(other) {
        const num = this.num * other.den + other.num * this.den;
        const den = this.den * other.den;
        return new Fraction(num, den);
    }

    multiply(other) {
        return new Fraction(this.num * other.num, this.den * other.den);
    }

    value() {
        if (this.den === 1n) return this.num;
        return this.num / this.den;
    }
}

function parseBigInt(str, base) {
    const digits = str.toLowerCase();
    const charset = "0123456789abcdefghijklmnopqrstuvwxyz";
    let result = 0n;
    for (let i = 0; i < digits.length; i++) {
        const digitValue = BigInt(charset.indexOf(digits[i]));
        result = result * BigInt(base) + digitValue;
    }
    return result;
}

const shares = [];
for (const key in data) {
    if (key === "keys") continue;
    const x = BigInt(key);
    const base = parseInt(data[key].base);
    const y = parseBigInt(data[key].value, base);
    shares.push({ x, y });
}

shares.sort((a, b) => (a.x < b.x ? -1 : 1));
const selected = shares.slice(0, k);

function lagrangeAtZero(points) {
    let result = new Fraction(0n);
    const k = points.length;

    for (let j = 0; j < k; j++) {
        const xj = points[j].x;
        const yj = points[j].y;
        let basis = new Fraction(1n);

        for (let m = 0; m < k; m++) {
            if (m === j) continue;
            const xm = points[m].x;
            const numerator = -xm;
            const denominator = xj - xm;
            basis = basis.multiply(new Fraction(numerator, denominator));
        }

        const term = basis.multiply(new Fraction(yj));
        result = result.add(term);
    }



    return result.num;
}

function displaySecret(secret) {
    console.log(`${secret}`);
}

const secret = lagrangeAtZero(selected);
displaySecret(secret);

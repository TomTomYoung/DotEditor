



export function fxToScalar(fx, x, args = {}) {
    if (typeof fx !== 'function') {
        throw new Error('fx must be a function');
    }
    if (!Array.isArray(x)) {
        throw new Error('x must be an array');
    }
    return x.map(value => fx(value, ...args));
}

export function fxyToScalar(fxy, x, y, args = {}) {
    if (typeof fxy !== 'function') {
        throw new Error('fxy must be a function');
    }
    if (!Array.isArray(x) || !Array.isArray(y)) {
        throw new Error('x and y must be arrays');
    }
    if (x.length !== y.length) {
        throw new Error('x and y must have the same length');
    }
    return x.map((value, index) => fxy(value, y[index], ...args));
}

export function fxyzToScalar(fxyz, x, y, z, args = {}) {
    if (typeof fxyz !== 'function') {
        throw new Error('fxyz must be a function');
    }
    if (!Array.isArray(x) || !Array.isArray(y) || !Array.isArray(z)) {
        throw new Error('x, y, and z must be arrays');
    }
    if (x.length !== y.length || y.length !== z.length) {
        throw new Error('x, y, and z must have the same length');
    }
    return x.map((value, index) => fxyz(value, y[index], z[index], ...args));
}





export function fv1ToScalar(fx, { x }, args = {}) {
    if (typeof fx !== 'function') {
        throw new Error('fx must be a function');
    }
    if (!Array.isArray(x)) {
        throw new Error('x must be an array');
    }
    return x.map(value => fx(value, ...args));
}

export function fv2ToScalar(fx, { x, y }, args = {}) {
    if (typeof fx !== 'function') {
        throw new Error('fx must be a function');
    }
    if (!Array.isArray(x) || !Array.isArray(y)) {
        throw new Error('x and y must be arrays');
    }
    if (x.length !== y.length) {
        throw new Error('x and y must have the same length');
    }
    return x.map((value, index) => fx(value, y[index], ...args));
}

export function fv3ToScalar(fx, { x, y, z }, args = {}) {
    if (typeof fx !== 'function') {
        throw new Error('fx must be a function');
    }
    if (!Array.isArray(x) || !Array.isArray(y) || !Array.isArray(z)) {
        throw new Error('x, y, and z must be arrays');
    }
    if (x.length !== y.length || y.length !== z.length) {
        throw new Error('x, y, and z must have the same length');
    }
    return x.map((value, index) => fx(value, y[index], z[index], ...args));
}



export function fx2Vector(fx, x, args = {}) {
    if (typeof fx !== 'function') {
        throw new Error('fx must be a function');
    }
    if (!Array.isArray(x)) {
        throw new Error('x must be an array');
    }
    return x.map(value => {
        const result = fx(value, ...args);
        if (!Array.isArray(result)) {
            throw new Error('fx must return an array');
        }
        return result;
    });
}

export function fxy2Vector(fxy, x, y, args = {}) {
    if (typeof fxy !== 'function') {
        throw new Error('fxy must be a function');
    }
    if (!Array.isArray(x) || !Array.isArray(y)) {
        throw new Error('x and y must be arrays');
    }
    if (x.length !== y.length) {
        throw new Error('x and y must have the same length');
    }
    return x.map((value, index) => {
        const result = fxy(value, y[index], ...args);
        if (!Array.isArray(result)) {
            throw new Error('fxy must return an array');
        }
        return result;
    });
}







// const xValues = [1, 2, 3, 4, 5];
// const mu = 3;
// const sigma = 1;
// const gaussianResults = fxToScalar(gaussian, xValues, [mu, sigma]);
// console.log(gaussianResults);

export function gaussian1D(x, mu = 0, sigma = 1) {
    if (sigma <= 0) {
        throw new Error('sigma must be positive');
    }
    const coefficient = 1 / (Math.sqrt(2 * Math.PI) * sigma);
    const exponent = -Math.pow(x - mu, 2) / (2 * Math.pow(sigma, 2));
    return coefficient * Math.exp(exponent);
}

export function gaussian1DArray(xArray, mu = 0, sigma = 1) {
    if (sigma <= 0) {
        throw new Error('sigma must be positive');
    }
    return fxToScalar(gaussian1D, xArray, [mu, sigma]);
}


// const xValues = [1, 2, 3];
// const yValues = [4, 5, 6];
// const muX = 2, muY = 5;
// const sigmaX = 1, sigmaY = 1.5;
// const gaussian2DResults = fxyToScalar(gaussian2D, xValues, yValues, [muX, muY, sigmaX, sigmaY]);
// console.log(gaussian2DResults);

export function gaussian2D(x, y, muX = 0, muY = 0, sigmaX = 1, sigmaY = 1) {
    if (sigmaX <= 0 || sigmaY <= 0) {
        throw new Error('sigmaX and sigmaY must be positive');
    }
    const coefficient = 1 / (2 * Math.PI * sigmaX * sigmaY);
    const exponent = -(Math.pow(x - muX, 2) / (2 * Math.pow(sigmaX, 2)) +
                      Math.pow(y - muY, 2) / (2 * Math.pow(sigmaY, 2)));
    return coefficient * Math.exp(exponent);
}

export function gaussian2DArray(xArray, yArray, muX = 0, muY = 0, sigmaX = 1, sigmaY = 1) {
    if (sigmaX <= 0 || sigmaY <= 0) {
        throw new Error('sigmaX and sigmaY must be positive');
    }
    if (!Array.isArray(xArray) || !Array.isArray(yArray)) {
        throw new Error('xArray and yArray must be arrays');
    }
    if (xArray.length !== yArray.length) {
        throw new Error('xArray and yArray must have the same length');
    }
    return fxyToScalar(gaussian2D, xArray, yArray, [muX, muY, sigmaX, sigmaY]);
}

// const xValues = [1, 2, 3];
// const yValues = [4, 5, 6];
// const zValues = [7, 8, 9];
// const muX = 2, muY = 5, muZ = 8;
// const sigmaX = 1, sigmaY = 1.5, sigmaZ = 2;

// const gaussianXYZResults = fxyzToScalar(gaussianXYZ, xValues, yValues, zValues, [muX, muY, muZ, sigmaX, sigmaY, sigmaZ]);
// console.log(gaussianXYZResults);

export function gaussian3D(x, y, z, muX = 0, muY = 0, muZ = 0, sigmaX = 1, sigmaY = 1, sigmaZ = 1) {
    if (sigmaX <= 0 || sigmaY <= 0 || sigmaZ <= 0) {
        throw new Error('sigmaX, sigmaY, and sigmaZ must be positive');
    }
    const coefficient = 1 / (Math.pow(2 * Math.PI, 1.5) * sigmaX * sigmaY * sigmaZ);
    const exponent = -(Math.pow(x - muX, 2) / (2 * Math.pow(sigmaX, 2)) +
                       Math.pow(y - muY, 2) / (2 * Math.pow(sigmaY, 2)) +
                       Math.pow(z - muZ, 2) / (2 * Math.pow(sigmaZ, 2)));
    return coefficient * Math.exp(exponent);
}

export function gaussian3DArray(xArray, yArray, zArray, muX = 0, muY = 0, muZ = 0, sigmaX = 1, sigmaY = 1, sigmaZ = 1) {
    if (sigmaX <= 0 || sigmaY <= 0 || sigmaZ <= 0) {
        throw new Error('sigmaX, sigmaY, and sigmaZ must be positive');
    }
    if (!Array.isArray(xArray) || !Array.isArray(yArray) || !Array.isArray(zArray)) {
        throw new Error('xArray, yArray, and zArray must be arrays');
    }
    if (xArray.length !== yArray.length || yArray.length !== zArray.length) {
        throw new Error('xArray, yArray, and zArray must have the same length');
    }
    return fxyzToScalar(gaussian3D, xArray, yArray, zArray, [muX, muY, muZ, sigmaX, sigmaY, sigmaZ]);
}


//平均
export function mean1D(data) {
    if (!Array.isArray(data)) {
        throw new Error('data must be an array');
    }
    const n = data.length;
    return data.reduce((acc, val) => acc + val, 0) / n;
}

export function mean2D(x, y) {
    if (!Array.isArray(x) || !Array.isArray(y)) {
        throw new Error('x and y must be arrays');
    }
    if (x.length !== y.length) {
        throw new Error('x and y must have the same length');
    }
    return [mean1D(x), mean1D(y)];
}

export function mean3D(x, y, z) {
    if (!Array.isArray(x) || !Array.isArray(y) || !Array.isArray(z)) {
        throw new Error('x, y, and z must be arrays');
    }
    if (x.length !== y.length || y.length !== z.length) {
        throw new Error('x, y, and z must have the same length');
    }
    return [mean1D(x), mean1D(y), mean1D(z)];
}


//分散
export function variance1D(data) {
    const mean = mean1D(data);
    return data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / data.length;
}

export function variance2D(x, y) {
    return [variance1D(x), variance1D(y)];
}

export function variance3D(x, y, z) {
    return [variance1D(x), variance1D(y), variance1D(z)];
}

//標準偏差
export function standardDeviation1D(data) {
    return Math.sqrt(variance1D(data));
}

export function standardDeviation2D(x, y) {
    return [standardDeviation1D(x), standardDeviation1D(y)];
}

export function standardDeviation3D(x, y, z) {
    return [standardDeviation1D(x), standardDeviation1D(y), standardDeviation1D(z)];
}

export function minMax1D(data) {
    return { min: Math.min(...data), max: Math.max(...data) };
}

export function minMax2D(x, y) {
    return {
        min: [Math.min(...x), Math.min(...y)],
        max: [Math.max(...x), Math.max(...y)],
    };
}

export function minMax3D(x, y, z) {
    return {
        min: [Math.min(...x), Math.min(...y), Math.min(...z)],
        max: [Math.max(...x), Math.max(...y), Math.max(...z)],
    };
}

export function covariance2D(x, y) {
    const meanX = mean1D(x);
    const meanY = mean1D(y);
    const n = x.length;
    return x.reduce((acc, val, idx) => acc + (val - meanX) * (y[idx] - meanY), 0) / n;
}

export function covariance3D(x, y, z) {
    return {
        xy: covariance2D(x, y),
        xz: covariance2D(x, z),
        yz: covariance2D(y, z),
    };
}

export function correlation2D(x, y) {
    const covXY = covariance2D(x, y);
    const stdX = standardDeviation1D(x);
    const stdY = standardDeviation1D(y);
    return covXY / (stdX * stdY);
}

export function correlation3D(x, y, z) {
    return {
        xy: correlation2D(x, y),
        xz: correlation2D(x, z),
        yz: correlation2D(y, z),
    };
}


export function betaPDF(x, alpha, beta) {
    if (x < 0 || x > 1) {
        throw new Error('x must be between 0 and 1');
    }
    if (alpha <= 0 || beta <= 0) {
        throw new Error('alpha and beta must be positive');
    }
    const B = (a, b) => (gamma(a) * gamma(b)) / gamma(a + b);
    return Math.pow(x, alpha - 1) * Math.pow(1 - x, beta - 1) / B(alpha, beta);
}

export function betaPDFArray(xArray, alpha, beta) {
    if (alpha <= 0 || beta <= 0) {
        throw new Error('alpha and beta must be positive');
    }
    return fxToScalar(betaPDF, xArray, [alpha, beta]);
}


export function gammaPDF(x, k, theta) {
    if (x < 0) {
        throw new Error('x must be non-negative');
    }
    if (k <= 0 || theta <= 0) {
        throw new Error('k and theta must be positive');
    }
    return Math.pow(x, k - 1) * Math.exp(-x / theta) / (gamma(k) * Math.pow(theta, k));
}

// const xValues = [1, 2, 3];
// const k = 2, theta = 1;
// const gammaResults = gammaPDFArray(xValues, k, theta);
// console.log(gammaResults);
// [0.18393972058572117, 0.2706705664732254, 0.22404180765538775]

export function gammaPDFArray(xArray, k, theta) {
    if (k <= 0 || theta <= 0) {
        throw new Error('k and theta must be positive');
    }
    if (!Array.isArray(xArray)) {
        throw new Error('xArray must be an array');
    }
    return fxToScalar(gammaPDF, xArray, [k, theta]);
}


export function exponentialPDF(x, lambda) {
    if (x < 0) {
        throw new Error('x must be non-negative');
    }
    if (lambda <= 0) {
        throw new Error('lambda must be positive');
    }
    return lambda * Math.exp(-lambda * x);
}

// const xValues = [1, 2, 3];
// const lambda = 1;
// const exponentialResults = exponentialPDFArray(xValues, lambda);
// console.log(exponentialResults);
// [0.36787944117144233, 0.1353352832366127, 0.049787068367863944]

export function exponentialPDFArray(xArray, lambda) {
    if (lambda <= 0) {
        throw new Error('lambda must be positive');
    }
    if (!Array.isArray(xArray)) {
        throw new Error('xArray must be an array');
    }
    return fxToScalar(exponentialPDF, xArray, [lambda]);
}


export function poissonPMF(k, lambda) {
    if (k < 0 || !Number.isInteger(k)) {
        throw new Error('k must be a non-negative integer');
    }
    if (lambda <= 0) {
        throw new Error('lambda must be positive');
    }
    return Math.pow(lambda, k) * Math.exp(-lambda) / factorial(k);
}

// const kValues = [0, 1, 2, 3];
// const lambda = 2;
// const poissonResults = poissonPMFArray(kValues, lambda);
// console.log(poissonResults);
// [0.1353352832366127, 0.2706705664732254, 0.2706705664732254, 0.1804470443154836]

export function poissonPMFArray(kArray, lambda) {
    if (lambda <= 0) {
        throw new Error('lambda must be positive');
    }
    if (!Array.isArray(kArray)) {
        throw new Error('kArray must be an array');
    }
    return fxToScalar(poissonPMF, kArray, [lambda]);
}


export function binomialPMF(k, n, p) {
    if (k < 0 || k > n || !Number.isInteger(k)) {
        throw new Error('k must be an integer between 0 and n');
    }
    if (p < 0 || p > 1) {
        throw new Error('p must be between 0 and 1');
    }
    const binomialCoefficient = factorial(n) / (factorial(k) * factorial(n - k));
    return binomialCoefficient * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// const kValues = [0, 1, 2];
// const n = 3, p = 0.5;
// const binomialResults = binomialPMFArray(kValues, n, p);
// console.log(binomialResults);
// [0.125, 0.375, 0.375]

export function binomialPMFArray(kArray, n, p) {
    if (n <= 0 || !Number.isInteger(n)) {
        throw new Error('n must be a positive integer');
    }
    if (p < 0 || p > 1) {
        throw new Error('p must be between 0 and 1');
    }
    if (!Array.isArray(kArray)) {
        throw new Error('kArray must be an array');
    }
    return fxToScalar(binomialPMF, kArray, [n, p]);
}


export function bernoulliPMF(k, p) {
    if (k !== 0 && k !== 1) {
        throw new Error('k must be 0 or 1');
    }
    if (p < 0 || p > 1) {
        throw new Error('p must be between 0 and 1');
    }
    return k === 1 ? p : 1 - p;
}

// const kValues = [0, 1];
// const p = 0.6;
// const bernoulliResults = bernoulliPMFArray(kValues, p);
// console.log(bernoulliResults);
// [0.4, 0.6]

export function bernoulliPMFArray(kArray, p) {
    if (p < 0 || p > 1) {
        throw new Error('p must be between 0 and 1');
    }
    if (!Array.isArray(kArray)) {
        throw new Error('kArray must be an array');
    }
    return fxToScalar(bernoulliPMF, kArray, [p]);
}




export function cauchyPDF(x, x0, gamma) {
    if (gamma <= 0) {
        throw new Error('gamma must be positive');
    }
    return 1 / (Math.PI * gamma * (1 + Math.pow((x - x0) / gamma, 2)));
}

// const xValues = [1, 2, 3];
// const x0 = 2, gamma = 1;
// const cauchyResults = cauchyPDFArray(xValues, x0, gamma);
// console.log(cauchyResults);
// [0.15915494309189535, 0.3183098861837907, 0.15915494309189535]

export function cauchyPDFArray(xArray, x0, gamma) {
    if (gamma <= 0) {
        throw new Error('gamma must be positive');
    }
    if (!Array.isArray(xArray)) {
        throw new Error('xArray must be an array');
    }
    return fxToScalar(cauchyPDF, xArray, [x0, gamma]);
}




export function logNormalPDF(x, mu, sigma) {
    if (x <= 0) {
        throw new Error('x must be positive');
    }
    if (sigma <= 0) {
        throw new Error('sigma must be positive');
    }
    return (1 / (x * sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-Math.pow(Math.log(x) - mu, 2) / (2 * Math.pow(sigma, 2)));
}

// const xValues = [1, 2, 3];
// const mu = 0, sigma = 0.5;
// const logNormalResults = logNormalPDFArray(xValues, mu, sigma);
// console.log(logNormalResults);
// [0.7978845608028654, 0.19947114020071635, 0.0527682255226094]

export function logNormalPDFArray(xArray, mu, sigma) {
    if (sigma <= 0) {
        throw new Error('sigma must be positive');
    }
    if (!Array.isArray(xArray)) {
        throw new Error('xArray must be an array');
    }
    return fxToScalar(logNormalPDF, xArray, [mu, sigma]);
}


export function weibullPDF(x, lambda, k) {
    if (x < 0) {
        throw new Error('x must be non-negative');
    }
    if (lambda <= 0 || k <= 0) {
        throw new Error('lambda and k must be positive');
    }
    return (k / lambda) * Math.pow(x / lambda, k - 1) * Math.exp(-Math.pow(x / lambda, k));
}

// const xValues = [0.5, 1, 1.5];
// const lambda = 1, k = 2;
// const weibullResults = weibullPDFArray(xValues, lambda, k);
// console.log(weibullResults);
// [0.7357588823428847, 0.7357588823428847, 0.22313016014842982]

export function weibullPDFArray(xArray, lambda, k) {
    if (lambda <= 0 || k <= 0) {
        throw new Error('lambda and k must be positive');
    }
    if (!Array.isArray(xArray)) {
        throw new Error('xArray must be an array');
    }
    return fxToScalar(weibullPDF, xArray, [lambda, k]);
}


export function zipfPMF(k, s, N) {
    if (k <= 0 || k > N || !Number.isInteger(k)) {
        throw new Error('k must be an integer between 1 and N');
    }
    const H = (n, s) => {
        let sum = 0;
        for (let i = 1; i <= n; i++) {
            sum += 1 / Math.pow(i, s);
        }
        return sum;
    };
    return 1 / (Math.pow(k, s) * H(N, s));
}

// const kValues = [1, 2, 3];
// const s = 1, N = 3;
// const zipfResults = zipfPMFArray(kValues, s, N);
// console.log(zipfResults);
// [0.6111111111111112, 0.3055555555555556, 0.08333333333333333]

export function zipfPMFArray(kArray, s, N) {
    if (!Array.isArray(kArray)) {
        throw new Error('kArray must be an array');
    }
    if (s <= 0 || N <= 0 || !Number.isInteger(N)) {
        throw new Error('s must be positive, and N must be a positive integer');
    }
    return fxToScalar(zipfPMF, kArray, [s, N]);
}






//ガンマ関数 (近似)
export function gamma(z) {
    // Lanczos approximation
    const g = 7;
    const C = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];

    if (z < 0.5) {
        return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    }

    z -= 1;
    let x = C[0];
    for (let i = 1; i < C.length; i++) {
        x += C[i] / (z + i);
    }
    const t = z + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

//階乗関数
export function factorial(n) {
    if (n < 0) {
        throw new Error('n must be non-negative');
    }
    if (n === 0) {
        return 1;
    }
    return n * factorial(n - 1);
}








// Parametric circle: x = centerX + r*cos(t), y = centerY + r*sin(t)
export function circle2Vector(t, centerX = 0, centerY = 0, radius = 1) {
    return [
        centerX + radius * Math.cos(t),
        centerY + radius * Math.sin(t)
    ];
}

export function circle2VectorArray(tArray, centerX = 0, centerY = 0, radius = 1) {
    if (!Array.isArray(tArray)) {
        throw new Error('tArray must be an array');
    }
    return fx2Vector(circle2Vector, tArray, [centerX, centerY, radius]);
}

// Parametric ellipse: x = centerX + a*cos(t), y = centerY + b*sin(t)
export function ellipse2Vector(t, centerX = 0, centerY = 0, a = 2, b = 1, rotation = 0) {
    // Generate points before rotation
    const x = a * Math.cos(t);
    const y = b * Math.sin(t);
    
    // Apply rotation
    const cosTheta = Math.cos(rotation);
    const sinTheta = Math.sin(rotation);
    const xRotated = x * cosTheta - y * sinTheta;
    const yRotated = x * sinTheta + y * cosTheta;
    
    // Translate to center
    return [
        centerX + xRotated,
        centerY + yRotated
    ];
}

export function ellipse2VectorArray(tArray, centerX = 0, centerY = 0, a = 2, b = 1, rotation = 0) {
    if (!Array.isArray(tArray)) {
        throw new Error('tArray must be an array');
    }
    return fx2Vector(ellipse2Vector, tArray, [centerX, centerY, a, b, rotation]);
}

// Spiral: r = a + b*t
export function spiral2Vector(t, centerX = 0, centerY = 0, a = 0, b = 0.2) {
    const r = a + b * t;
    return [
        centerX + r * Math.cos(t),
        centerY + r * Math.sin(t)
    ];
}

export function spiral2VectorArray(tArray, centerX = 0, centerY = 0, a = 0, b = 0.2) {
    if (!Array.isArray(tArray)) {
        throw new Error('tArray must be an array');
    }
    return fx2Vector(spiral2Vector, tArray, [centerX, centerY, a, b]);
}

// Lissajous curve: x = A*sin(at + δ), y = B*sin(bt)
export function lissajous2Vector(t, A = 1, B = 1, a = 3, b = 2, delta = Math.PI/2) {
    return [
        A * Math.sin(a * t + delta),
        B * Math.sin(b * t)
    ];
}

export function lissajous2VectorArray(tArray, A = 1, B = 1, a = 3, b = 2, delta = Math.PI/2) {
    if (!Array.isArray(tArray)) {
        throw new Error('tArray must be an array');
    }
    return fx2Vector(lissajous2Vector, tArray, [A, B, a, b, delta]);
}

// Utility function to generate parameter array
export function generateTArray(start = 0, end = 2 * Math.PI, steps = 100) {
    const array = new Array(steps);
    const step = (end - start) / (steps - 1);
    for (let i = 0; i < steps; i++) {
        array[i] = start + i * step;
    }
    return array;
}


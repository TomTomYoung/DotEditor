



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





























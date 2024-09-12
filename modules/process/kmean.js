

//#region kmeans

export function simpleKMeans(points, k, maxIterations = 20) {
    let centroids = points.slice(0, k);

    for (let iter = 0; iter < maxIterations; iter++) {
        const clusters = Array(k).fill().map(() => []);
        for (const point of points) {
            let minDist = Infinity;
            let closestCentroidIndex = 0;
            for (let i = 0; i < k; i++) {
                const dist = euclideanDistance(point, centroids[i]);
                if (dist < minDist) {
                    minDist = dist;
                    closestCentroidIndex = i;
                }
            }
            clusters[closestCentroidIndex].push(point);
        }

        const newCentroids = clusters.map(cluster =>
            cluster.length > 0 ? averagePoint(cluster) : centroids[0]
        );

        if (centroids.every((centroid, i) =>
            euclideanDistance(centroid, newCentroids[i]) < 0.001
        )) {
            break;
        }

        centroids = newCentroids;
    }

    return centroids;
}

export function euclideanDistance(p1, p2) {
    return Math.sqrt(p1.reduce((sum, v, i) => sum + Math.pow(v - p2[i], 2), 0));
}

export function averagePoint(points) {
    const sum = points.reduce((acc, p) => acc.map((v, i) => v + p[i]), Array(points[0].length).fill(0));
    return sum.map(v => v / points.length);
}

//#endregion
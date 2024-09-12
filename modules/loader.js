// modules/loader.js

export function loadHTML(id, url) {
    return fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok ' + response.statusText);
            }
            return response.text();
        })
        .then(data => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = data;
            } else {
                console.error(`Element with id "${id}" not found`);
            }
            return data;
        })
        .catch(error => {
            console.error('There was a problem with the fetch operation:', error);
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = '<p>コンテンツを読み込めませんでした。</p>';
            }
            throw error;
        });
}

export function loadCSS(url) {
    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;

        link.onload = () => {
            console.log(`CSSファイル ${url} の読み込みに成功しました`);
            resolve(url);
        };

        link.onerror = () => {
            console.error(`CSSファイル ${url} の読み込みに失敗しました`);
            reject(new Error(`CSSファイル ${url} の読み込みに失敗しました`));
        };

        document.head.appendChild(link);
    });
}

// export function loadScript(url) {
//     return new Promise((resolve, reject) => {
//         const script = document.createElement('script');
//         script.src = url;

//         script.onload = () => {
//             console.log(`スクリプトファイル ${url} の読み込みに成功しました`);
//             resolve(url);
//         };

//         script.onerror = () => {
//             console.error(`スクリプトファイル ${url} の読み込みに失敗しました`);
//             reject(new Error(`スクリプトファイル ${url} の読み込みに失敗しました`));
//         };

//         document.head.appendChild(script);
//     });
// }

export function loadScript(url) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.type = 'module';  // ここでモジュールとして読み込む指定を追加
        
        script.onload = () => {
            console.log(`スクリプトファイル ${url} の読み込みに成功しました`);
            resolve(url);
        };

        script.onerror = (error) => {
            console.error(`スクリプトファイル ${url} の読み込みに失敗しました`);
            console.error('Error details:', error);

            // ネットワークエラーの詳細を取得
            fetch(url)
                .then(response => {
                    if (!response.ok) {
                        console.error(`HTTP error! status: ${response.status}`);
                        console.error('Response:', response);
                    }
                })
                .catch(fetchError => {
                    console.error('Fetch error:', fetchError);
                });

            reject(new Error(`スクリプトファイル ${url} の読み込みに失敗しました: ${error}`));
        };

        document.head.appendChild(script);
    });
}
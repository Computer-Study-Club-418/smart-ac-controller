const state = {temp: 24.5, humidity: 48, on: false, setTemp: 23, mode:"冷房", tab:"home", settingsOpen: false, notify: true, low:15, high: 32};

//温度などの表記を一括で変える関数
function update() {
    document.getElementById("temp").textContent = state.temp.toFixed(1);
    document.getElementById("humidity").textContent = state.humidity;
    document.getElementById("run").hidden =!state.on;
    document.getElementById("set-temp").textContent = state.setTemp.toFixed(1);
    document.getElementById("ac-state").textContent = state.on ? state.mode + "で運転中" : "停止中";
    document.getElementById("home-screen").hidden = state.tab !== "home";
    document.getElementById("ac-screen").hidden = state.tab !== "ac";
    document.getElementById("screen-title").textContent = state.tab === "home" ? "Home" : "Air Conditioner";
    document.getElementById("settings").hidden = !state.settingsOpen;
    document.getElementById("notify").textContent = state.notify ? "ON" : "OFF";
    document.getElementById("low").textContent = state.low;
    document.getElementById("high").textContent = state.high;

    const alertData = getAlert();
    document.getElementById("note").hidden = !alertData;
    if(alertData) {
        document.getElementById("note-text").textContent = alertData.text;
        document.getElementById("note-mode").textContent = alertData.mode;
    }
}

//ページを開いた時にデータを表示するため
update();

//通知からの電源ボタン
document.getElementById("quick-power").addEventListener("click", () => {
    const alertData = getAlert();
    if(state.on && state.mode === alertData.mode) {
        state.on = false;
    } else {
        state.on = true;
        state.mode = alertData.mode;
        state.setTemp = alertData.mode === "暖房" ? 22 : 26;
    }
    update();
});

//通知用関数
function getAlert() {
    if(!state.notify) return null;
    if(state.temp < state.low) return{text:"室温が低めです", mode:"暖房"};
    if(state.temp > state.high) return{text:"室温が高めです", mode:"冷房"};
    if(state.humidity >= 70) return{text:"湿度が高めです", mode:"除湿"};
    return null;
}

//温度ダウンボタン
document.getElementById("temp-down").addEventListener("click", () => {
    state.setTemp = Math.max(16, state.setTemp -0.5);
    update();
})

//温度アップボタン
document.getElementById("temp-up").addEventListener("click", () => {
    state.setTemp = Math.min(30, state.setTemp + 0.5);
    update();
})

//電源ボタン
document.getElementById("power").addEventListener("click", () => {
    state.on = !state.on;
    update();
})

//暖房ボタンの挙動
document.getElementById("mode-heat").addEventListener("click", () => {
    state.mode = "暖房";
    update();
})

//冷房ボタンの挙動
document.getElementById("mode-cool").addEventListener("click", () => {
    state.mode = "冷房";
    update();
})

//除湿ボタンの挙動
document.getElementById("mode-dry").addEventListener("click", () => {
    state.mode = "除湿";
    update();
})

//ホームボタンの挙動
document.getElementById("tab-home").addEventListener("click", () => {
    state.tab = "home";
    update();
})

//エアコンボタンの挙動
document.getElementById("tab-ac").addEventListener("click", () => {
    state.tab = "ac";
    update();
})

//設定を開く
document.getElementById("open-settings").addEventListener("click", () => {
    state.settingsOpen = true;
    update();
})

//設定を閉じる
document.getElementById("close-settings").addEventListener("click", () => {
    state.settingsOpen = false;
    update();
})

//通知オンオフの切り替え
document.getElementById("notify").addEventListener("click", () => {
    state.notify = !state.notify;
    update();
})

//低温通知温度マイナス
document.getElementById("low-down").addEventListener("click", () => {
    state.low = Math.max(5, state.low - 1);
    update();
})

//低温通知温度プラス
document.getElementById("low-up").addEventListener("click", () => {
    state.low = Math.min(state.high - 1, state.low + 1);
    update();
})

//高温通知温度マイナス
document.getElementById("high-down").addEventListener("click", () => {
    state.high = Math.max(state.low + 1, state.high - 1);
    update();
})

//高温通知温度プラス
document.getElementById("high-up").addEventListener("click", () => {
    state.high = Math.min(40, state.high + 1);
    update();
})
const state = {temp: 24.5, humidity: 48, on: false, setTemp: 23, mode:"冷房"};

//温度などの表記を一括で変える関数
function update() {
    document.getElementById("temp").textContent = state.temp.toFixed(1);
    document.getElementById("humidity").textContent = state.humidity;
    document.getElementById("run").hidden =!state.on;
    document.getElementById("set-temp").textContent = state.setTemp.toFixed(1);
    document.getElementById("ac-state").textContent = state.on ? state.mode + "で運転中" : "停止中";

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
    if(state.temp < 15) return{text:"室温が低めです", mode:"暖房"};
    if(state.temp > 32) return{text:"室温が高めです", mode:"冷房"};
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
const state = {temp: 24.5, humidity: 48, on: false, setTemp: 23};

//温度などの表記を一括で変える関数
function update() {
    document.getElementById("temp").textContent = state.temp.toFixed(1);
    document.getElementById("humidity").textContent = state.humidity;
    document.getElementById("run").hidden =!state.on;
    document.getElementById("set-temp").textContent = state.setTemp.toFixed(1);
    document.getElementById("ac-state").textContent = state.on ? "運転中" : "停止中";

    const alertData = getAlert();
    document.getElementById("note").hidden = !alertData;
    if(alertData) {
        document.getElementById("note-text").textContent = alertData.text;
        document.getElementById("note-mode").textContent = alertData.mode;
    }
}

//謎、後で確認
update();

//多分通知からの電源ボタン？　
document.getElementById("quick-power").addEventListener("click", () => {
    state.on = !state.on;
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


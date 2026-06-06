import { DataManager } from "./DataManager";
import { globalValues } from "./Global";
import { SceneTitle } from "./Scenes/SceneTitle";
import { Scene, sceneManager } from "./Utilities/SceneManager";

//不正なページ遷移の防止
document.addEventListener("keydown", (e) => {
    if (["Tab", "Space", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
    }
});

//起動時処理
document.addEventListener("DOMContentLoaded", async () => {
    const searchParams = new URLSearchParams(new URL(window.location.href).search);
    if (searchParams.get("nosave")) globalValues.nosave = true;

    DataManager.read();
    await sceneManager.change(SceneTitle);
});

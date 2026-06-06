import { globalValues } from "./Global";
import { SceneTitle } from "./Scenes/SceneTitle";
import { DataCompressor } from "./Utilities/DataCompressor";
import { PageManager } from "./Utilities/Page/PageManager";
import { sceneManager } from "./Utilities/SceneManager";

export class DataManager {
    private static key = [7, 11, 11];

    static save() {
        if (globalValues.nosave) return;
        const data = [
            globalValues.maxClearStage + 1,
            globalValues.bgmVolume,
            globalValues.seVolume,
            //
        ];
        localStorage.setItem("V*ectorSpace", DataCompressor.compressArray(data, this.key));
    }

    static read() {
        if (globalValues.nosave) return;

        const compressedData = localStorage.getItem("V*ectorSpace");
        if (!compressedData) return;
        const data = DataCompressor.decompressArray(compressedData, this.key);
        globalValues.maxClearStage = data[0] - 1;
        globalValues.bgmVolume = data[1];
        globalValues.seVolume = data[2];
    }

    static deletePlayData() {
        globalValues.maxClearStage = -1;
        this.save();
        PageManager.resetMemory();
        sceneManager.change(SceneTitle);
    }

    static delete() {
        localStorage.removeItem("V*ectorSpace");
        globalValues.maxClearStage = -1;
        globalValues.bgmVolume = 10;
        globalValues.seVolume = 10;
        PageManager.resetMemory();
        sceneManager.change(SceneTitle);
    }
}

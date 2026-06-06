import { globalValues } from "./Global";
import { Music } from "./Utilities/Music/Music";
import { MusicManager } from "./Utilities/Music/MusicManager";

export function setupMusics() {
    if (Music.g$initialized) {
        return;
    }

    Music.init();
    MusicManager.add({
        name: "Vector Space",
        src: "assets/musics/Vector Space.m4a",
        srcVolume: 0.8,
        loop: true,
        type: "BGM",
    });

    MusicManager.add({
        name: "Unreachability",
        src: "assets/musics/Unreachability.m4a",
        srcVolume: 0.8,
        loop: true,
        type: "BGM",
    });

    MusicManager.add({
        name: "Touch",
        src: "assets/sounds/se_touch.wav",
        srcVolume: 0.5,
        loop: false,
        type: "SE",
    });

    MusicManager.add({
        name: "Goal",
        src: "assets/sounds/goal.wav",
        srcVolume: 0.5,
        loop: false,
        type: "SE",
    });

    Music.s$masterBGMVolume = globalValues.bgmVolume;
    Music.s$masterSEVolume = globalValues.seVolume;
    MusicManager.updateAllGain();
}

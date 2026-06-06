import { globalValues } from "../Global";
import { ElementEventSetter } from "../Utilities/Element/ElementEventSetter";
import { ElementManager } from "../Utilities/Element/ElementManager";
import { LoopManager } from "../Utilities/Loop/LoopManager";
import { MusicManager } from "../Utilities/Music/MusicManager";
import { Scene } from "../Utilities/SceneManager";

export class SceneEnding extends Scene {
    private elementManager: ElementManager;
    constructor() {
        super("src/HTML/SceneEnding.html");
        this.elementManager = new ElementManager(this);
        this.sceneSetters.push(
            new ElementEventSetter(this.elementManager)
            //
        );
    }

    protected initialize(): void {
        this.setPageAnimation();
    }

    protected close(): void {}

    defaultStart(): void {
        globalValues.endTime = Date.now();
        this.pageManager.openPage("ending-0");
        MusicManager.get("Touch")?.play();
        let index = 1;
        const loop = new LoopManager();
        loop.s$loopFrequency = 4000;
        loop.addHandler("loop", () => {
            if (index == 6) {
                loop.stop();
                this.pageManager.backPage(-2);
                return;
            }
            this.pageManager.openPage(`ending-${index}`);
            MusicManager.get("Touch")?.play();
            index++;
        });
        loop.start();
    }

    private setPageAnimation() {
        this.pageManager.g$pages.forEach((page) => {
            page.setOpenAnimation(
                [
                    {
                        transform: "translate(0, 0.3vh)",
                        opacity: 0,
                    },
                    {
                        transform: "",
                        opacity: 1,
                    },
                ],
                {
                    duration: 200,
                    direction: "normal",
                    iterations: 1,
                    easing: "ease-in",
                }
            );
            page.setCloseAnimation(
                [
                    {
                        transform: "",
                        opacity: 1,
                    },
                    {
                        transform: "translate(0, 10vh)",
                        opacity: 0,
                    },
                ],
                {
                    duration: 300,
                    direction: "normal",
                    iterations: 1,
                    easing: "ease-in",
                }
            );
        });
    }
}

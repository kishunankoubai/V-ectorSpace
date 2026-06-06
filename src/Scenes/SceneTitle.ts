import { DataManager } from "../DataManager";
import { globalValues } from "../Global";
import { setupMusics } from "../Sound";
import { ElementEventSetter } from "../Utilities/Element/ElementEventSetter";
import { ElementManager } from "../Utilities/Element/ElementManager";
import { PageInteraction } from "../Utilities/Interaction/PageInteraction";
import { PageInteractionSetter } from "../Utilities/Interaction/PageInteractionSetter";
import { Music } from "../Utilities/Music/Music";
import { MusicManager } from "../Utilities/Music/MusicManager";
import { Scene, sceneManager } from "../Utilities/SceneManager";
import { ScenePlay } from "./ScenePlay";

export class SceneTitle extends Scene {
    private elementManager: ElementManager;
    private pageInteraction: PageInteraction;
    constructor() {
        super("src/HTML/SceneTitle.html");
        this.elementManager = new ElementManager(this);
        this.pageInteraction = new PageInteraction(this);
        this.sceneSetters.push(
            new ElementEventSetter(this.elementManager),
            new PageInteractionSetter(this.pageInteraction)
            //
        );
    }

    protected initialize(): void {
        this.setPageAnimation();
        this.setPageStart();
        this.setSettingButton();
        this.setStageButton();
        this.pageInteraction.start();
        let clearTime: number | null = null;
        if (globalValues.startTime != null && globalValues.endTime != null) clearTime = globalValues.endTime - globalValues.startTime;

        if (globalValues.maxClearStage != 5) {
            document.querySelector<HTMLElement>("#title :nth-child(4)")!.remove();
            document.querySelector<HTMLElement>("#title :nth-child(4)")!.remove();
        } else {
            if (clearTime != null && clearTime <= 210000) {
                document.querySelector<HTMLElement>("#title :nth-child(4)")!.remove();
                const date = new Date(clearTime);
                document.querySelector<HTMLElement>("#bonus2 .text:nth-child(3)")!.innerText =
                    `ClearTime: ${(date.getMinutes() + "").padStart(2, "0")}:${(date.getSeconds() + "").padStart(2, "0")}:${(Math.floor(date.getMilliseconds() / 10) + "").padStart(2, "0")}`;
            } else {
                document.querySelector<HTMLElement>("#title :nth-child(5)")!.remove();
            }
        }
    }

    protected close(): void {}

    defaultStart(): void {
        this.pageManager.openPage("pageStart");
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

    private setStageButton() {
        document.querySelectorAll<HTMLElement>("[data-stage]").forEach((button) => {
            const stageNumber = Number.parseInt(button.dataset.stage || "0");
            button.addEventListener("click", async () => {
                globalValues.stageNumber = stageNumber;
                this.pageManager.sceneClose();
                await this.pageManager.getPage("stageSelect")?.hasClosed();
                await sceneManager.change(ScenePlay);
            });
            if (stageNumber > globalValues.maxClearStage + 1) button.remove();
        });
    }

    private setPageStart() {
        document.getElementById("pageStart")!.addEventListener("click", () => {
            setupMusics();
        });
        if (globalValues.maxClearStage == -1) globalValues.startTime = Date.now();
    }

    private setSettingButton() {
        const bgmLabel = document.querySelector<HTMLElement>("#volumeSetting .container .container:nth-child(1) .label:nth-child(3)")!;
        const seLabel = document.querySelector<HTMLElement>("#volumeSetting .container .container:nth-child(2) .label:nth-child(3)")!;
        bgmLabel.innerText = globalValues.bgmVolume + "";
        seLabel.innerText = globalValues.seVolume + "";

        document.querySelectorAll<HTMLElement>("#volumeSetting .button").forEach((button, i) => {
            button.addEventListener("click", async () => {
                switch (i) {
                    case 0:
                        Music.s$masterBGMVolume = Music.g$masterBGMVolume - 0.1;
                        break;
                    case 1:
                        Music.s$masterBGMVolume = Music.g$masterBGMVolume + 0.1;
                        break;
                    case 2:
                        Music.s$masterSEVolume = Music.g$masterSEVolume - 0.1;
                        break;
                    case 3:
                        Music.s$masterSEVolume = Music.g$masterSEVolume + 0.1;
                        break;
                }
                MusicManager.updateAllGain();
                globalValues.bgmVolume = Math.round(Music.g$masterBGMVolume * 10);
                globalValues.seVolume = Math.round(Music.g$masterSEVolume * 10);
                DataManager.save();
                if (i < 2) {
                    bgmLabel.innerText = globalValues.bgmVolume + "";
                } else if (i < 4) {
                    MusicManager.get("Touch")?.play();
                    seLabel.innerText = globalValues.seVolume + "";
                }
            });
        });

        this.pageManager.addHandler(["openPage-playDataWarning", "openPage-allDataWarning"], (pageId: string) => {
            const button = document.querySelector<HTMLElement>(`#${pageId} .container .button`)!;
            button.style.display = "none";
            setTimeout(() => {
                button.style.display = "";
            }, 1400);
        });
        document.querySelector<HTMLElement>("#playDataWarning .container .button")!.addEventListener("click", () => {
            DataManager.deletePlayData();
        });
        document.querySelector<HTMLElement>("#allDataWarning .container .button")!.addEventListener("click", () => {
            DataManager.delete();
        });
    }
}

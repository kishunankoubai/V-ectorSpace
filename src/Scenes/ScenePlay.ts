import { DataManager } from "../DataManager";
import { Game } from "../Game/Game";
import { stageClasses } from "../Game/Stage";
import { globalValues } from "../Global";
import { ElementEventSetter } from "../Utilities/Element/ElementEventSetter";
import { ElementManager } from "../Utilities/Element/ElementManager";
import { inputManager } from "../Utilities/Interaction/InputManager";
import { InputInfo } from "../Utilities/Interaction/InputObserver";
import { PageInteraction } from "../Utilities/Interaction/PageInteraction";
import { PageInteractionSetter } from "../Utilities/Interaction/PageInteractionSetter";
import { MusicManager } from "../Utilities/Music/MusicManager";
import { Scene, sceneManager } from "../Utilities/SceneManager";
import { SceneEnding } from "./SceneEnding";

export class ScenePlay extends Scene {
    private elementManager: ElementManager;
    private pageInteraction: PageInteraction;
    private controller = new AbortController();

    private game: Game | null = null;
    constructor() {
        super("src/HTML/ScenePlay.html");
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
        this.setupPausePage();
        this.setupResultPage();
        this.pageInteraction.start();

        this.game = new Game(stageClasses[globalValues.stageNumber]);
        document.getElementById("play")!.appendChild(this.game.g$element);
        this.game.addHandler("eventCircle", () => {
            MusicManager.get("Touch")?.play();
        });
        this.game.addHandler("goal", () => {
            this.game!.loop.stop();
            globalValues.maxClearStage = Math.max(globalValues.maxClearStage, globalValues.stageNumber);
            DataManager.save();
            MusicManager.get("Goal")?.play();
            this.pageManager.openPage("result");
        });
        this.game.addHandler("gameEnd", () => {
            const playPage = this.pageManager.g$currentPage!.g$element;
            const endAnimation = playPage.animate(
                [
                    {
                        opacity: 1,
                    },
                    {
                        opacity: 0,
                    },
                ],
                {
                    duration: 1000,
                    direction: "normal",
                    iterations: 1,
                    easing: "ease-in",
                    fill: "forwards",
                }
            );
            endAnimation.play();
            MusicManager.fadeOutBGM(800);
            setTimeout(() => {
                globalValues.maxClearStage = Math.max(globalValues.maxClearStage, globalValues.stageNumber);
                DataManager.save();
                this.game!.loop.stop();
                sceneManager.change(SceneEnding);
            }, 1000);
        });
    }

    protected close(): void {
        this.game?.loop?.stop();
        this.controller.abort();
    }

    defaultStart(): void {
        this.pageManager.openPage("play");
        this.game?.loop?.start();
        if (globalValues.stageNumber <= 2) MusicManager.get("Vector Space")?.play();
        else MusicManager.get("Unreachability")?.play();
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
                        transform: "translate(0, 0.3vh)",
                        opacity: 0,
                    },
                ],
                {
                    duration: 200,
                    direction: "normal",
                    iterations: 1,
                    easing: "ease-in",
                }
            );
        });

        const resultPage = this.pageManager.getPage("result")!;
        resultPage.setOpenAnimation(
            [
                {
                    transform: "translate(0, -100vh)",
                },
                {
                    transform: "translate(0, 0)",
                },
                {
                    transform: "translate(0, -3vh)",
                },
                {
                    transform: "",
                },
            ],
            {
                duration: 400,
                direction: "normal",
                iterations: 1,
                easing: "ease-in",
            }
        );
    }

    setupPausePage() {
        this.pageManager.addHandler("changePage-play", () => {
            inputManager.addHandler("inputValid", ([_, info]: [any, InputInfo]) => {
                const pauseInputName = ["KeyP", "Escape", "button:9"];
                if (pauseInputName.includes(info.name) && this.game && !this.game.loop.g$isStopping) {
                    this.game.loop.stop();
                    this.pageManager.openPage("pause");
                }
            });
        });

        //画面を閉じたりした場合、自動でポーズにする
        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.hidden && this.game && !this.game.g$hasFinished && !this.game.loop.g$isStopping) {
                    this.game.loop.stop();
                    this.pageManager.openPage("pause");
                }
            },
            { signal: this.controller.signal }
        );

        const container = document.querySelector<HTMLElement>("#pause .container")!;
        container.querySelector(":nth-child(1)")?.addEventListener("click", () => {
            if (this.game) this.game.loop.start();
            this.pageManager.backPage(1);
            MusicManager.fadeAllBGM(1, 200);
        });
        container.querySelector(":nth-child(2)")?.addEventListener("click", async () => {
            await MusicManager.fadeOutBGM(100);
            await this.pageManager.backPageImmediately(2);
            sceneManager.change(ScenePlay);
        });
        container.querySelector(":nth-child(3)")?.addEventListener("click", async () => {
            await MusicManager.fadeOutBGM(100);
            this.pageManager.backPage(2);
        });

        this.pageManager.addHandler("openPage-pause", () => {
            MusicManager.fadeAllBGM(0.5, 200);
        });
    }

    setupResultPage() {
        const container = document.querySelector<HTMLElement>("#result .container")!;
        container.querySelector(":nth-child(1)")?.addEventListener("click", async () => {
            await MusicManager.fadeOutBGM(100);
            this.pageManager.backPage(2);
        });
        container.querySelector(":nth-child(2)")?.addEventListener("click", async () => {
            await MusicManager.fadeOutBGM(100);
            await this.pageManager.backPageImmediately(2);
            sceneManager.change(ScenePlay);
        });
    }
}

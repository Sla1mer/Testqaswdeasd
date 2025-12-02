import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppRoot, Group, Panel, Text } from "@vkontakte/vkui";
import CameraService from "@/API/CameraService.js";
import "./styles.css";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function CamerasPage() {
    const [cameras, setCameras] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();
    const directionCrossing = location.state?.directionCrossing;
    const direction = location.state?.direction;
    const videoRefs = useRef({});

    // Обработка кнопки "назад"
    const handleBack = () => {
        navigate(`/borderCrossing/info/${directionCrossing.id}`, {
            state: {
                direction: direction,
                directionCrossing: directionCrossing,
            },
        });
    };

    useEffect(() => {
        CameraService.getAllByDirectionId(directionCrossing.id)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setCameras(r);
                }
            })
            .catch((error) => {
                console.error(error);
            });
    }, [directionCrossing.id]);

    useEffect(() => {
        const loadHlsScript = () => {
            return new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = "https://mmx.kgd.ru/hls.min.js";
                script.onload = () => resolve();
                script.onerror = () =>
                    reject(new Error("Failed to load HLS.js"));
                document.head.appendChild(script);
            });
        };

        const initializeHls = () => {
            if (window.Hls) {
                cameras.forEach((camera) => {
                    if (videoRefs.current[camera.id] && Hls.isSupported()) {
                        const hls = new Hls();
                        const video = videoRefs.current[camera.id];
                        hls.loadSource(
                            `https://mmx.kgd.ru/traffic/${camera.url}`,
                        );
                        hls.attachMedia(video);
                        hls.on(Hls.Events.MANIFEST_PARSED, () => {
                            video.play();
                        });
                    } else if (
                        videoRefs.current[camera.id] &&
                        videoRefs.current[camera.id].canPlayType(
                            "application/vnd.apple.mpegurl",
                        )
                    ) {
                        videoRefs.current[camera.id].src =
                            `https://mmx.kgd.ru/traffic/${camera.url}`;
                        videoRefs.current[camera.id].addEventListener(
                            "canplay",
                            () => {
                                videoRefs.current[camera.id].play();
                            },
                        );
                    }
                });
            } else {
                console.error("Hls.js is not available");
            }
        };

        loadHlsScript()
            .then(() => {
                initializeHls();
            })
            .catch((error) => {
                console.error("Error loading HLS.js:", error);
            });

        return () => {
            // Clean up HLS instances if necessary
            if (window.Hls) {
                Object.values(videoRefs.current).forEach((video) => {
                    if (video && Hls.instances) {
                        Hls.instances.forEach((hls) => {
                            if (hls.media === video) {
                                hls.destroy();
                            }
                        });
                    }
                });
            }
        };
    }, [cameras]);

    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    useEffect(() => {
        const handleLoad = () => {
            if (window.Ya && window.yaContextCb) {
                window.yaContextCb.push(() => {
                    Ya.adfoxCode.create({
                        ownerId: 295558,
                        containerId: "adfox_174015303427275510",
                        params: {
                            pp: "h",
                            ps: "iwlo",
                            p2: "jijs",
                        },
                    });
                });
            } else {
                console.error("Ya или yaContextCb не определены");
            }
        };

        if (document.readyState === "complete") {
            handleLoad();
        } else {
            window.addEventListener("load", handleLoad);
        }
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    useEffect(() => {
        const handleLoad = () => {
            if (window.Ya && window.yaContextCb) {
                window.yaContextCb.push(() => {
                    Ya.adfoxCode.create({
                        ownerId: 295558,
                        containerId: "adfox_174015319006385510",
                        params: {
                            pp: "h",
                            ps: "iwln",
                            p2: "jijs",
                        },
                    });
                });
            } else {
                console.error("Ya или yaContextCb не определены");
            }
        };

        if (document.readyState === "complete") {
            handleLoad();
        } else {
            window.addEventListener("load", handleLoad);
        }
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    return (
        <AppRoot>
            <Panel>
                <PanelAbstract
                    onClick={handleBack}
                    state={{
                        state: {
                            direction: direction,
                            directionCrossing: directionCrossing,
                        },
                    }}
                    path={`/borderCrossing/info/${directionCrossing.id}`}
                >
                    {`Камеры ${directionCrossing.from_city.name} - ${directionCrossing.to_city.name}`}
                </PanelAbstract>

                <div className="container" style={{ margin: "0" }}>
                    {(directionCrossing.from_city.name === "Брест" ||
                        directionCrossing.to_city.name === "Брест" ||
                        directionCrossing.from_city.name === "Каменный Лог" ||
                        directionCrossing.to_city.name === "Каменный Лог" ||
                        directionCrossing.from_city.name === "Бенякони" ||
                        directionCrossing.to_city.name === "Бенякони") && (
                        <div id="adfox_174015303427275510"></div>
                    )}

                    {(directionCrossing.from_city.name === "Мамоново II" ||
                        directionCrossing.to_city.name === "Мамоново II" ||
                        directionCrossing.from_city.name === "Багратионовск" ||
                        directionCrossing.to_city.name === "Багратионовск" ||
                        directionCrossing.from_city.name === "Чернышевское" ||
                        directionCrossing.to_city.name === "Чернышевское" ||
                        directionCrossing.from_city.name === "Советск" ||
                        directionCrossing.to_city.name === "Советск") && (
                        <div id="adfox_174015319006385510"></div>
                    )}

                    <Group>
                        {directionCrossing.from_city.name === "Верхний Ларс" ? (
                            <>
                                <div className={"card-camera"}>
                                    <div
                                        className="iv-embed"
                                        style={{
                                            margin: "0 auto",
                                            padding: 0,
                                            border: 0,
                                        }}
                                    >
                                        <div
                                            className="iv-v"
                                            style={{
                                                display: "block",
                                                margin: 0,
                                                padding: "1px",
                                                border: 0,
                                                background: "#000",
                                            }}
                                        >
                                            <iframe
                                                className="iv-i"
                                                style={{
                                                    display: "block",
                                                    margin: 0,
                                                    padding: 0,
                                                    border: 0,
                                                    width: "100%",
                                                }}
                                                src="https://open.ivideon.com/embed/v3/?server=100-ZpHotDeXax1XGrI2bLKYmk&amp;camera=0&amp;width=&amp;height=&amp;lang=ru"
                                                width="640"
                                                height="360"
                                                frameBorder="0"
                                                allow="autoplay; fullscreen; clipboard-write; picture-in-picture"
                                            ></iframe>
                                        </div>
                                        <div
                                            className="iv-b"
                                            style={{
                                                display: "block",
                                                margin: 0,
                                                padding: 0,
                                                border: 0,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    float: "right",
                                                    textAlign: "right",
                                                    padding: "0 0 10px",
                                                    lineHeight: "10px",
                                                }}
                                            >
                                                <a
                                                    className="iv-a"
                                                    style={{
                                                        font: "10px Verdana, sans-serif",
                                                        color: "inherit",
                                                        opacity: ".6",
                                                    }}
                                                    href="https://www.ivideon.com/"
                                                    target="_blank"
                                                >
                                                    Powered by Ivideon
                                                </a>
                                            </div>
                                            <div
                                                style={{
                                                    clear: "both",
                                                    height: 0,
                                                    overflow: "hidden",
                                                }}
                                            >
                                                &nbsp;
                                            </div>
                                            <script src="https://open.ivideon.com/embed/v3/embedded.js"></script>
                                        </div>
                                    </div>

                                    <Text className="desc-card">
                                        Батуми. Новый бульвар
                                    </Text>
                                </div>

                                <div className={"card-camera"}>
                                    <div
                                        onClick={() =>
                                            openUrlInNewTab(
                                                "https://www.earthcam.com/world/georgia/tbilisi/borjomi/?cam=mtkvaririver",
                                            )
                                        }
                                    >
                                        <img
                                            src={`/images/tbilisi.png`}
                                            alt={"header"}
                                            className="header-image-camera cameraPic"
                                        />
                                    </div>

                                    <Text className="desc-card">
                                        Вид на Тбилиси, река Кура
                                    </Text>
                                </div>

                                <div className={"card-camera"}>
                                    <div
                                        onClick={() =>
                                            openUrlInNewTab(
                                                "https://www.youtube.com/watch?v=DllYGCGM-yY",
                                            )
                                        }
                                    >
                                        <img
                                            src={`/images/Gudauri.png`}
                                            alt={"header"}
                                            className="header-image-camera cameraPic"
                                        />
                                    </div>

                                    <Text className="desc-card">
                                        Гудаури, кафе Витамин, верх канатной
                                        дороги "Солико" (трансляция на Youtube)
                                    </Text>
                                </div>
                            </>
                        ) : (
                            <>
                                {cameras.length !== 0 ? (
                                    cameras.map((camera) => (
                                        <div
                                            key={camera.id}
                                            className="card-camera"
                                        >
                                            {camera.url.substring(0, 3) ===
                                            "pko" ? (
                                                <div className="video-container">
                                                    <video
                                                        id={camera.id}
                                                        ref={(el) =>
                                                            (videoRefs.current[
                                                                camera.id
                                                            ] = el)
                                                        }
                                                        controls
                                                        muted
                                                        autoPlay
                                                        playsInline
                                                        style={{
                                                            margin: "10px 0",
                                                            width: "100%",
                                                            aspectRatio: "16/9",
                                                        }}
                                                    />
                                                </div>
                                            ) : camera.url.substring(0, 4) ===
                                              "bywc" ? (
                                                <div>
                                                    <img
                                                        className="header-image-camera"
                                                        src={`https://vdspx.cnvlab.ru/${camera.url}`}
                                                        alt={""}
                                                    />
                                                </div>
                                            ) : (
                                                <div
                                                    onClick={() =>
                                                        openUrlInNewTab(
                                                            camera.url,
                                                        )
                                                    }
                                                >
                                                    <img
                                                        src={`/${camera.photo}`}
                                                        alt={"header"}
                                                        className="header-image-camera cameraPic"
                                                    />
                                                </div>
                                            )}
                                            <Text
                                                className="desc-card"
                                                onClick={() => {
                                                    console.log(
                                                        camera.url.substring(
                                                            0,
                                                            6,
                                                        ),
                                                    );
                                                }}
                                            >
                                                {camera.description}
                                            </Text>
                                        </div>
                                    ))
                                ) : (
                                    <p>No directions available</p>
                                )}
                            </>
                        )}
                    </Group>
                </div>
            </Panel>
        </AppRoot>
    );
}

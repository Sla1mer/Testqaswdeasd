/******/ (() => {
    // webpackBootstrap
    /******/ var __webpack_modules__ = {
        /***/ "./resources/js/app.jsx":
            /*!******************************!*\
  !*** ./resources/js/app.jsx ***!
  \******************************/
            /***/ () => {
                throw new Error(
                    "Module build failed (from ./node_modules/babel-loader/lib/index.js):\nSyntaxError: /home/convlab3/Рабочий стол/border-backend/resources/js/app.jsx: Support for the experimental syntax 'jsx' isn't currently enabled (19:13):\n\n\u001b[0m \u001b[90m 17 |\u001b[39m\n \u001b[90m 18 |\u001b[39m         root\u001b[33m.\u001b[39mrender(\n\u001b[31m\u001b[1m>\u001b[22m\u001b[39m\u001b[90m 19 |\u001b[39m             \u001b[33m<\u001b[39m\u001b[33mReact\u001b[39m\u001b[33m.\u001b[39m\u001b[33mStrictMode\u001b[39m\u001b[33m>\u001b[39m\n \u001b[90m    |\u001b[39m             \u001b[31m\u001b[1m^\u001b[22m\u001b[39m\n \u001b[90m 20 |\u001b[39m                 \u001b[33m<\u001b[39m\u001b[33mAppRouting\u001b[39m \u001b[33m/\u001b[39m\u001b[33m>\u001b[39m\n \u001b[90m 21 |\u001b[39m             \u001b[33m<\u001b[39m\u001b[33m/\u001b[39m\u001b[33mReact\u001b[39m\u001b[33m.\u001b[39m\u001b[33mStrictMode\u001b[39m\u001b[33m>\u001b[39m\n \u001b[90m 22 |\u001b[39m         )\u001b[33m;\u001b[39m\u001b[0m\n\nAdd @babel/preset-react (https://github.com/babel/babel/tree/main/packages/babel-preset-react) to the 'presets' section of your Babel config to enable transformation.\nIf you want to leave it as-is, add @babel/plugin-syntax-jsx (https://github.com/babel/babel/tree/main/packages/babel-plugin-syntax-jsx) to the 'plugins' section to enable parsing.\n\nIf you already added the plugin for this syntax to your config, it's possible that your config isn't being loaded.\nYou can re-run Babel with the BABEL_SHOW_CONFIG_FOR environment variable to show the loaded configuration:\n\tnpx cross-env BABEL_SHOW_CONFIG_FOR=/home/convlab3/Рабочий стол/border-backend/resources/js/app.jsx <your build command>\nSee https://babeljs.io/docs/configuration#print-effective-configs for more info.\n\n    at constructor (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:349:19)\n    at Parser.raise (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:3247:19)\n    at Parser.expectOnePlugin (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:3281:18)\n    at Parser.parseExprAtom (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10907:18)\n    at Parser.parseExprSubscripts (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10562:23)\n    at Parser.parseUpdate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10547:21)\n    at Parser.parseMaybeUnary (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10527:23)\n    at Parser.parseMaybeUnaryOrPrivate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10381:61)\n    at Parser.parseExprOps (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10386:23)\n    at Parser.parseMaybeConditional (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10363:23)\n    at Parser.parseMaybeAssign (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10326:21)\n    at /home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10296:39\n    at Parser.allowInAnd (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11911:12)\n    at Parser.parseMaybeAssignAllowIn (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10296:17)\n    at Parser.parseExprListItem (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11671:18)\n    at Parser.parseCallExpressionArguments (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10748:22)\n    at Parser.parseCoverCallAndAsyncArrowHead (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10665:29)\n    at Parser.parseSubscript (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10602:19)\n    at Parser.parseSubscripts (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10575:19)\n    at Parser.parseExprSubscripts (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10566:17)\n    at Parser.parseUpdate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10547:21)\n    at Parser.parseMaybeUnary (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10527:23)\n    at Parser.parseMaybeUnaryOrPrivate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10381:61)\n    at Parser.parseExprOps (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10386:23)\n    at Parser.parseMaybeConditional (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10363:23)\n    at Parser.parseMaybeAssign (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10326:21)\n    at Parser.parseExpressionBase (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10280:23)\n    at /home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10276:39\n    at Parser.allowInAnd (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11906:16)\n    at Parser.parseExpression (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10276:17)\n    at Parser.parseStatementContent (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12350:23)\n    at Parser.parseStatementLike (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12217:17)\n    at Parser.parseStatementListItem (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12197:17)\n    at Parser.parseBlockOrModuleBlockBody (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12770:61)\n    at Parser.parseBlockBody (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12763:10)\n    at Parser.parseBlock (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:12751:10)\n    at Parser.parseFunctionBody (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11596:24)\n    at Parser.parseFunctionBodyAndFinish (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11582:10)\n    at Parser.parseMethod (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11540:31)\n    at Parser.parseObjectMethod (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11444:19)\n    at Parser.parseObjPropValue (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11475:23)\n    at Parser.parsePropertyDefinition (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11415:17)\n    at Parser.parseObjectLike (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:11330:21)\n    at Parser.parseExprAtom (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10847:23)\n    at Parser.parseExprSubscripts (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10562:23)\n    at Parser.parseUpdate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10547:21)\n    at Parser.parseMaybeUnary (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10527:23)\n    at Parser.parseMaybeUnaryOrPrivate (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10381:61)\n    at Parser.parseExprOps (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10386:23)\n    at Parser.parseMaybeConditional (/home/convlab3/Рабочий стол/border-backend/node_modules/@babel/parser/lib/index.js:10363:23)",
                );

                /***/
            },

        /***/ "./resources/css/app.css":
            /*!*******************************!*\
  !*** ./resources/css/app.css ***!
  \*******************************/
            /***/ (
                __unused_webpack_module,
                __webpack_exports__,
                __webpack_require__,
            ) => {
                "use strict";
                __webpack_require__.r(__webpack_exports__);
                // extracted by mini-css-extract-plugin

                /***/
            },

        /******/
    };
    /************************************************************************/
    /******/ // The module cache
    /******/ var __webpack_module_cache__ = {};
    /******/
    /******/ // The require function
    /******/ function __webpack_require__(moduleId) {
        /******/ // Check if module is in cache
        /******/ var cachedModule = __webpack_module_cache__[moduleId];
        /******/ if (cachedModule !== undefined) {
            /******/ return cachedModule.exports;
            /******/
        }
        /******/ // Create a new module (and put it into the cache)
        /******/ var module = (__webpack_module_cache__[moduleId] = {
            /******/ // no module.id needed
            /******/ // no module.loaded needed
            /******/ exports: {},
            /******/
        });
        /******/
        /******/ // Execute the module function
        /******/ __webpack_modules__[moduleId](
            module,
            module.exports,
            __webpack_require__,
        );
        /******/
        /******/ // Return the exports of the module
        /******/ return module.exports;
        /******/
    }
    /******/
    /******/ // expose the modules object (__webpack_modules__)
    /******/ __webpack_require__.m = __webpack_modules__;
    /******/
    /************************************************************************/
    /******/ /* webpack/runtime/chunk loaded */
    /******/ (() => {
        /******/ var deferred = [];
        /******/ __webpack_require__.O = (result, chunkIds, fn, priority) => {
            /******/ if (chunkIds) {
                /******/ priority = priority || 0;
                /******/ for (
                    var i = deferred.length;
                    i > 0 && deferred[i - 1][2] > priority;
                    i--
                )
                    deferred[i] = deferred[i - 1];
                /******/ deferred[i] = [chunkIds, fn, priority];
                /******/ return;
                /******/
            }
            /******/ var notFulfilled = Infinity;
            /******/ for (var i = 0; i < deferred.length; i++) {
                /******/ var [chunkIds, fn, priority] = deferred[i];
                /******/ var fulfilled = true;
                /******/ for (var j = 0; j < chunkIds.length; j++) {
                    /******/ if (
                        (priority & (1 === 0) || notFulfilled >= priority) &&
                        Object.keys(__webpack_require__.O).every((key) =>
                            __webpack_require__.O[key](chunkIds[j]),
                        )
                    ) {
                        /******/ chunkIds.splice(j--, 1);
                        /******/
                    } else {
                        /******/ fulfilled = false;
                        /******/ if (priority < notFulfilled)
                            notFulfilled = priority;
                        /******/
                    }
                    /******/
                }
                /******/ if (fulfilled) {
                    /******/ deferred.splice(i--, 1);
                    /******/ var r = fn();
                    /******/ if (r !== undefined) result = r;
                    /******/
                }
                /******/
            }
            /******/ return result;
            /******/
        };
        /******/
    })();
    /******/
    /******/ /* webpack/runtime/hasOwnProperty shorthand */
    /******/ (() => {
        /******/ __webpack_require__.o = (obj, prop) =>
            Object.prototype.hasOwnProperty.call(obj, prop);
        /******/
    })();
    /******/
    /******/ /* webpack/runtime/make namespace object */
    /******/ (() => {
        /******/ // define __esModule on exports
        /******/ __webpack_require__.r = (exports) => {
            /******/ if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
                /******/ Object.defineProperty(exports, Symbol.toStringTag, {
                    value: "Module",
                });
                /******/
            }
            /******/ Object.defineProperty(exports, "__esModule", {
                value: true,
            });
            /******/
        };
        /******/
    })();
    /******/
    /******/ /* webpack/runtime/jsonp chunk loading */
    /******/ (() => {
        /******/ // no baseURI
        /******/
        /******/ // object to store loaded and loading chunks
        /******/ // undefined = chunk not loaded, null = chunk preloaded/prefetched
        /******/ // [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
        /******/ var installedChunks = {
            /******/ "/js/app": 0,
            /******/ "css/app": 0,
            /******/
        };
        /******/
        /******/ // no chunk on demand loading
        /******/
        /******/ // no prefetching
        /******/
        /******/ // no preloaded
        /******/
        /******/ // no HMR
        /******/
        /******/ // no HMR manifest
        /******/
        /******/ __webpack_require__.O.j = (chunkId) =>
            installedChunks[chunkId] === 0;
        /******/
        /******/ // install a JSONP callback for chunk loading
        /******/ var webpackJsonpCallback = (
            parentChunkLoadingFunction,
            data,
        ) => {
            /******/ var [chunkIds, moreModules, runtime] = data;
            /******/ // add "moreModules" to the modules object,
            /******/ // then flag all "chunkIds" as loaded and fire callback
            /******/ var moduleId,
                chunkId,
                i = 0;
            /******/ if (chunkIds.some((id) => installedChunks[id] !== 0)) {
                /******/ for (moduleId in moreModules) {
                    /******/ if (__webpack_require__.o(moreModules, moduleId)) {
                        /******/ __webpack_require__.m[moduleId] =
                            moreModules[moduleId];
                        /******/
                    }
                    /******/
                }
                /******/ if (runtime) var result = runtime(__webpack_require__);
                /******/
            }
            /******/ if (parentChunkLoadingFunction)
                parentChunkLoadingFunction(data);
            /******/ for (; i < chunkIds.length; i++) {
                /******/ chunkId = chunkIds[i];
                /******/ if (
                    __webpack_require__.o(installedChunks, chunkId) &&
                    installedChunks[chunkId]
                ) {
                    /******/ installedChunks[chunkId][0]();
                    /******/
                }
                /******/ installedChunks[chunkId] = 0;
                /******/
            }
            /******/ return __webpack_require__.O(result);
            /******/
        };
        /******/
        /******/ var chunkLoadingGlobal = (self["webpackChunk"] =
            self["webpackChunk"] || []);
        /******/ chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
        /******/ chunkLoadingGlobal.push = webpackJsonpCallback.bind(
            null,
            chunkLoadingGlobal.push.bind(chunkLoadingGlobal),
        );
        /******/
    })();
    /******/
    /************************************************************************/
    /******/
    /******/ // startup
    /******/ // Load entry module and return exports
    /******/ // This entry module depends on other loaded chunks and execution need to be delayed
    /******/ __webpack_require__.O(undefined, ["css/app"], () =>
        __webpack_require__("./resources/js/app.jsx"),
    );
    /******/ var __webpack_exports__ = __webpack_require__.O(
        undefined,
        ["css/app"],
        () => __webpack_require__("./resources/css/app.css"),
    );
    /******/ __webpack_exports__ = __webpack_require__.O(__webpack_exports__);
    /******/
    /******/
})();

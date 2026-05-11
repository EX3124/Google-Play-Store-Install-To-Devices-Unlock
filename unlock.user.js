// ==UserScript==
// @name         Google Play 设备解锁 (iframe内部版)
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  在 tokenized.play.google.com 域内移除禁用状态
// @match        https://tokenized.play.google.com/eacquire/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    console.log('iframe内部脚本已启动');

    // 核心修改函数
    function enableElement(el) {
        if (!el) return;
        let modified = false;
        if (el.classList.contains('RDPZE')) {
            el.classList.remove('RDPZE');
            modified = true;
        }
        if (el.hasAttribute('aria-disabled')) {
            el.removeAttribute('aria-disabled');
            modified = true;
        }
        if (modified) {
            console.log('已修改元素:', el);
        }
    }

    // 精确选择器（基于你提供的HTML结构）
    const selector = 'div[jsname="wQNmvb"][role="option"].MocG8c.s5dGd';

    // 轮询等待元素出现（因为iframe内部也可能是动态加载的）
    const maxAttempts = 100;  // 最多尝试100次，间隔300ms，共30秒
    let attempts = 0;
    const interval = setInterval(() => {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            elements.forEach(enableElement);
            clearInterval(interval);
            console.log('初始元素修改完成');
        }
        attempts++;
        if (attempts >= maxAttempts) {
            clearInterval(interval);
            console.log('轮询超时，未找到元素，请检查选择器或页面结构');
        }
    }, 300);

    // 监听动态添加的元素（防止后续新增）
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) { // 元素节点
                    if (node.matches && node.matches(selector)) {
                        enableElement(node);
                    }
                    const descendants = node.querySelectorAll(selector);
                    descendants.forEach(enableElement);
                }
            });
        });
    });
    observer.observe(document.body, { childList: true, subtree: true });
})();

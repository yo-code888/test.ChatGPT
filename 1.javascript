// script.js

"use strict";

(() => {

    /* ==============================================
       01. THEME MANAGEMENT
    ============================================== */

    const root = document.documentElement;
    const themeToggle = document.getElementById("theme-toggle");
    const footerTheme = document.getElementById("footer-theme");
    const themeLabel = document.getElementById("theme-label");
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const STORAGE_KEY = "forma-theme";

    const availableThemes = [
        "system",
        "light",
        "dark"
    ];

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            return availableThemes.includes(saved)
                ? saved
                : "system";

        } catch {
            return "system";
        }
    }

    let currentTheme = getSavedTheme();

    function resolveTheme(theme) {
        if (theme === "system") {
            return systemTheme.matches ? "dark" : "light";
        }

        return theme;
    }

    function applyTheme(theme) {

        const resolvedTheme = resolveTheme(theme);

        root.dataset.theme = resolvedTheme;

        if (themeMeta) {
            themeMeta.content =
                resolvedTheme === "dark"
                    ? "#0b0b0b"
                    : "#fafafa";
        }

        if (themeLabel) {

            const labels = {
                system: "System theme",
                light: "Light theme",
                dark: "Dark theme"
            };

            themeLabel.textContent = labels[theme];
        }

        if (themeToggle) {
            themeToggle.setAttribute(
                "aria-label",
                resolvedTheme === "dark"
                    ? "ライトモードに切り替える"
                    : "ダークモードに切り替える"
            );
        }
    }

    function setTheme(theme) {

        if (!availableThemes.includes(theme)) {
            return;
        }

        currentTheme = theme;

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // ストレージが利用できない環境でも動作を継続する。
        }

        applyTheme(theme);
    }

    applyTheme(currentTheme);

    themeToggle?.addEventListener("click", () => {

        const resolvedTheme = resolveTheme(currentTheme);

        setTheme(
            resolvedTheme === "dark"
                ? "light"
                : "dark"
        );
    });

    footerTheme?.addEventListener("click", () => {

        const currentIndex =
            availableThemes.indexOf(currentTheme);

        const nextIndex =
            (currentIndex + 1) % availableThemes.length;

        setTheme(availableThemes[nextIndex]);
    });

    function handleSystemThemeChange() {

        if (currentTheme === "system") {
            applyTheme("system");
        }
    }

    if (systemTheme.addEventListener) {
        systemTheme.addEventListener(
            "change",
            handleSystemThemeChange
        );
    } else {
        systemTheme.addListener(handleSystemThemeChange);
    }

    /* ==============================================
       02. MOBILE NAVIGATION
    ============================================== */

    const menuToggle = document.getElementById("menu-toggle");
    const navigation = document.getElementById("navigation");
    const header = document.getElementById("header");

    function setMenuState(isOpen) {

        if (!menuToggle || !navigation) {
            return;
        }

        navigation.classList.toggle("open", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "メニューを閉じる"
                : "メニューを開く"
        );
    }

    menuToggle?.addEventListener("click", () => {

        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        setMenuState(!isOpen);
    });

    navigation?.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            menuToggle?.getAttribute("aria-expanded") === "true"
        ) {
            setMenuState(false);
            menuToggle.focus();
        }
    });

    document.addEventListener("click", event => {

        if (
            header &&
            !header.contains(event.target)
        ) {
            setMenuState(false);
        }
    });

    const desktopMedia = window.matchMedia(
        "(min-width: 768px)"
    );

    function handleViewportChange(event) {

        if (event.matches) {
            setMenuState(false);
        }
    }

    if (desktopMedia.addEventListener) {
        desktopMedia.addEventListener(
            "change",
            handleViewportChange
        );
    } else {
        desktopMedia.addListener(handleViewportChange);
    }

    /* ==============================================
       03. HEADER & ACTIVE NAVIGATION
    ============================================== */

    const sections = Array.from(
        document.querySelectorAll("main section[id]")
    );

    const navigationLinks = Array.from(
        document.querySelectorAll(".navigation a")
    );

    let scrollScheduled = false;

    function updateScrollState() {

        header?.classList.toggle(
            "scrolled",
            window.scrollY > 16
        );

        const headerHeight = header?.offsetHeight || 76;
        const threshold = headerHeight + 140;

        let activeSection = sections[0]?.id;

        for (const section of sections) {

            if (
                section.getBoundingClientRect().top <= threshold
            ) {
                activeSection = section.id;
            }
        }

        const reachedBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 4;

        if (reachedBottom && sections.length) {
            activeSection = sections[sections.length - 1].id;
        }

        navigationLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${activeSection}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        scrollScheduled = false;
    }

    function scheduleScrollUpdate() {

        if (!scrollScheduled) {
            scrollScheduled = true;
            window.requestAnimationFrame(updateScrollState);
        }
    }

    window.addEventListener(
        "scroll",
        scheduleScrollUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        scheduleScrollUpdate,
        { passive: true }
    );

    updateScrollState();

    /* ==============================================
       04. CONTACT FORM — DEMO
    ============================================== */

    const contactForm = document.getElementById("contact-form");
    const formStatus = document.getElementById("form-status");

    contactForm?.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.reportValidity()) {
            return;
        }

        /*
         * フロントエンドの入力確認のみ実装。
         * バックエンド、メール送信API、外部サービスへの
         * 接続は行っていない。
         * 入力された個人情報は保存・送信しない。
         */

        if (formStatus) {

            formStatus.textContent =
                "入力内容を確認しました。" +
                "現在はデモ版のため、お問い合わせは送信されていません。";

            formStatus.classList.add("confirmed");
        }

    });

    contactForm?.addEventListener("input", () => {

        if (
            formStatus &&
            formStatus.classList.contains("confirmed")
        ) {

            formStatus.classList.remove("confirmed");

            formStatus.textContent =
                "このフォームはデモです。" +
                "入力内容は外部に送信されません。";
        }
    });

    /* ==============================================
       05. COPYRIGHT YEAR
    ============================================== */

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    /*
     * 実装上の前提・制限
     *
     * - FORMAは仮のブランド名。
     * - プロジェクト名・ダッシュボード内の数値は架空のサンプル。
     * - 外部画像素材やJavaScriptライブラリは不使用。
     * - WebフォントのみGoogle Fontsを利用。
     * - 問い合わせの実送信機能は未実装。
     * - 実機・ブラウザでの表示検証は未実施。
     */

})();

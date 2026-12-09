
// Регистрация Service Worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {
            const registration =
                await navigator.serviceWorker.register(
                    "./service-worker.js"
                );

            console.log(
                "Service Worker зарегистрирован:",
                registration.scope
            );

        } catch (error) {
            console.error(
                "Ошибка регистрации Service Worker:",
                error
            );
        }

    });

} else {
    console.log("Браузер не поддерживает Service Worker");
}

(() => {
    "use strict";

    const origin = "http://192.168.0.1";
    if (location.origin !== origin || !["#msg_main", "#msg_list"].includes(location.hash)) {
        alert("First open Device SMS in the OLAX modem panel at 192.168.0.1.");
        return;
    }

    const jquery = window.jQuery;
    const refresh = document.getElementById("smslist-refresh");
    if (typeof jquery?.ajaxPrefilter !== "function" || !refresh) {
        alert("The Device SMS page has not loaded. Open it again and run the bookmark.");
        return;
    }

    if (!window.olaxMf982SmsRepairActive) {
        jquery.ajaxPrefilter("json", (options, original) => {
            const url = new URL(options.url, location.href);
            if (url.origin !== origin || url.pathname !== "/goform/goform_get_cmd_process" ||
                String(options.type || "GET").toUpperCase() !== "GET") {
                return;
            }

            const command = typeof original.data === "object" && original.data !== null
                ? original.data.cmd
                : new URLSearchParams(original.data || "").get("cmd") || url.searchParams.get("cmd");
            if (command !== "sms_data_total" && command !== "pbm_init_flag") {
                return;
            }

            const previousFilter = options.dataFilter;
            options.dataFilter = function (raw, type) {
                if (typeof raw === "string" && command === "sms_data_total") {
                    // This firmware emits unescaped U+0011 inside JSON strings.
                    raw = raw.replace(/\x11/g, "\\u0011");
                } else if (typeof raw === "string" && command === "pbm_init_flag") {
                    try {
                        const reply = JSON.parse(raw);
                        if (reply?.pbm_init_flag === "") {
                            // Use the panel's existing SMS path without the optional phonebook.
                            reply.pbm_init_flag = "6";
                            raw = JSON.stringify(reply);
                        }
                    } catch {
                        // Leave unrelated response errors for the panel to handle.
                    }
                }
                return previousFilter ? previousFilter.call(this, raw, type) : raw;
            };
        });
        window.olaxMf982SmsRepairActive = true;
    }

    refresh.click();
})();

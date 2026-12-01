# OLAX MF982 SMS recovery

**English** · [راهنمای کامل فارسی](README.fa.md)

The OLAX MF982 web panel can get stuck on **Waiting…** when **Device SMS** shows **100/100**. The list stays empty and **Delete** is disabled. This Chrome bookmarklet repairs the list response in the open modem tab so you can use the panel's own Delete button.

## What you need

- Chrome on a computer connected to your modem.
- An active sign-in to the modem's web panel at `http://192.168.0.1`.
- The [bookmark import file](OLAX-MF982-SMS-Recovery.html). On GitHub, open the file and use **Download raw file**. Save it with the `.html` extension.

You can review the [JavaScript source](OLAX-MF982-SMS-Recovery.js) before importing. It works only on the modem's Device SMS page at the address above. It refreshes the list using the panel's existing controls. Deletion remains a separate action you take in the panel.

## Recovery in Chrome

1. Sign in to your modem and open **SMS → Device**. Leave that tab open if it is stuck on **Waiting…**.
2. Press **Ctrl+Shift+O** to open Chrome's Bookmark Manager. Open its three-dot menu, choose **Import bookmarks**, and select `OLAX-MF982-SMS-Recovery.html`. [Chrome's bookmark import guide](https://support.google.com/chrome/answer/96816?hl=en)
3. Return to the **Device SMS** tab. In Chrome's bookmarks menu, click **OLAX SMS Recovery** while that tab is active. Look under **Imported** or **Other bookmarks** if it is not on the bookmarks bar.
4. When the list appears, review the entries and select only the conversations you want to remove. A row can represent several messages from the same number. Click **Delete** in the modem panel and confirm your selection.
5. Check the **Device SMS** counter. A value below **100/100** confirms that space was freed.

The repair lasts for the current page. If you reload or reopen the panel and **Waiting…** returns, run the bookmark again. You can remove the bookmark from Chrome when you are done. No factory reset or firmware installation is needed for this procedure.

## If it still gets stuck

| What you see | What to check |
| --- | --- |
| “First open Device SMS…” | Make the signed-in **Device SMS** tab at `http://192.168.0.1` active, then run the bookmark from Chrome's menu. |
| “The Device SMS page has not loaded” | Open **SMS → Device** again and wait for its buttons to appear before running the bookmark. |
| The bookmark is missing | Check the **Imported** and **Other bookmarks** folders in Bookmark Manager. The import file must have an `.html` extension. |
| **Waiting…** remains, or the counter does not fall after you delete | Your firmware may behave differently, or the cause may be different. Record the **Software Version**, the **Device SMS** count, and any visible error before reporting it. Redact subscriber and device identifiers, public IP addresses, phone numbers, and message content. |

## Why the panel gets stuck

On the inspected modem, the capacity response was valid and reported **100 of 100 device slots used**. The separate list response contained a raw control character, **U+0011**, inside a JSON string. Chrome's strict JSON parser rejected that response. The panel's list error handler emptied the list and left the loading overlay visible. Asking the modem for a smaller list still returned malformed JSON.

The bookmarklet changes the raw character into the valid JSON escape `\u0011` before the panel parses the response. It also handles an empty phonebook status by letting the panel take its existing path for opening SMS without contact names. These adjustments are limited to the panel's two read requests in the active tab. The bookmarklet leaves modem settings and its deletion workflow alone.

## Tested scope

- **Hardware:** `F231CT_V3.1_OM_HS`.
- **Firmware:** the inspected build ended in `AYXMF982_M_P003`.
- The exact code embedded in the bookmark file was tested against the modem's real list response. It parsed all **100 records** after the repair.
- Running the bookmark in a live Chrome session and deleting messages end to end were not verified during that test. Compatibility with other firmware builds is unverified.

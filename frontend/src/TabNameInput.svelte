<script>
    import { createEventDispatcher } from "svelte";
    import { MAX_TAB_NAME } from "./tabs.js";

    /** The name the box opens with. */
    export let value = "";

    const dispatch = createEventDispatcher();

    function handleKeydown(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            dispatch("commit", { value: e.currentTarget.value, viaKey: true });
        } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            dispatch("cancel");
        }
    }

    // WebView2 drops line breaks from text pasted into a one-line box, so "npm run dev⏎npm test" would arrive as
    // "npm run devnpm test". Paste it ourselves with each run of whitespace turned into one space.
    function handlePaste(e) {
        const text = e.clipboardData?.getData("text") ?? "";
        e.preventDefault();
        const box = e.currentTarget;
        box.setRangeText(text.replace(/\s+/g, " "), box.selectionStart, box.selectionEnd, "end");
        capLength(box);
    }

    // maxlength counts UTF-16 units, which would cap an emoji name at 15; count characters instead.
    function capLength(box) {
        const chars = Array.from(box.value);
        if (chars.length > MAX_TAB_NAME) box.value = chars.slice(0, MAX_TAB_NAME).join("");
    }

    /** Svelte action: put the caret in the box with the old name selected, ready to overtype. */
    function selectOnMount(node) {
        node.focus();
        node.select();
    }
</script>

<!-- Clicks stay in the box: switching tabs would focus the terminal and end the edit. Right-click stays too, so the
     box gets the normal Cut / Copy / Paste menu rather than the tab's Rename / Close menu. -->
<input
    class="tab-title-input"
    data-shortcuts="off"
    {value}
    aria-label="Tab name"
    use:selectOnMount
    on:keydown={handleKeydown}
    on:paste={handlePaste}
    on:input={(e) => capLength(e.currentTarget)}
    on:blur={(e) => dispatch("commit", { value: e.currentTarget.value, viaKey: false })}
    on:click|stopPropagation
    on:dblclick|stopPropagation
    on:contextmenu|stopPropagation
/>

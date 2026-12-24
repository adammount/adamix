const INTERACTIVE_SELECTOR =
	'a[href], button, input, select, textarea, summary, [contenteditable="true"], [role="switch"]'

export function isInteractiveTarget(target: EventTarget | null) {
	return target instanceof Element && !!target.closest(INTERACTIVE_SELECTOR)
}

export function isInsideDialog(target: EventTarget | null) {
	return target instanceof Element && !!target.closest('[role="dialog"]')
}

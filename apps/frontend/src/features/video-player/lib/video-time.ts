export function clampTime(time: number, duration: number) {
	const max = Number.isFinite(duration) ? duration : 0
	return Math.min(Math.max(time, 0), max)
}

export function getBufferedPercent({
	buffered,
	duration
}: Pick<HTMLVideoElement, 'buffered' | 'duration'>) {
	if (!buffered.length || !duration) return 0
	return (buffered.end(buffered.length - 1) / duration) * 100
}

const FINISHED_RATIO = 0.95

export function getResumePosition(currentTime: number, duration: number) {
	const isFinished = Number.isFinite(duration) && currentTime >= duration * FINISHED_RATIO
	return isFinished ? 0 : Math.floor(currentTime)
}

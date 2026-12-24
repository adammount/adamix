import { useHotkeys } from 'react-hotkeys-hook'

import { isInsideDialog, isInteractiveTarget } from '../lib/is-interactive-target'

import type { SkipDirection } from './use-video-progress'

const VOLUME_STEP = 0.1

const OPTIONS = {
	preventDefault: true,
	ignoreEventWhen: (event: KeyboardEvent) => isInsideDialog(event.target)
}

const SPACE_OPTIONS = {
	preventDefault: true,
	ignoreEventWhen: (event: KeyboardEvent) =>
		isInteractiveTarget(event.target) || isInsideDialog(event.target)
}

interface Props {
	volume: number
	togglePlayPause: () => void
	toggleFullScreen: () => void
	toggleMute: () => void
	toggleTheaterMode: () => void
	changeVolume: (value: number) => void
	skipTime: (direction: SkipDirection) => void
}

export function useVideoHotkeys({ volume, changeVolume, skipTime, ...actions }: Props) {
	useHotkeys('space', () => actions.togglePlayPause(), SPACE_OPTIONS)
	useHotkeys('left', () => skipTime('backward'), OPTIONS)
	useHotkeys('right', () => skipTime('forward'), OPTIONS)
	useHotkeys('up', () => changeVolume(volume + VOLUME_STEP), OPTIONS)
	useHotkeys('down', () => changeVolume(volume - VOLUME_STEP), OPTIONS)
	useHotkeys('m', () => actions.toggleMute(), OPTIONS)
	useHotkeys('f', () => actions.toggleFullScreen(), OPTIONS)
	useHotkeys('t', () => actions.toggleTheaterMode(), OPTIONS)
}

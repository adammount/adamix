import type { LucideIcon } from 'lucide-react'

import { Switch } from '@/shared/ui/switch'

import { SettingsRow } from './settings-row'

interface Props {
	icon?: LucideIcon
	label: string
	isChecked: boolean
	onChange: (isChecked: boolean) => void
	disabled?: boolean
}

export function SwitchRow({ icon, label, isChecked, onChange, disabled }: Props) {
	return (
		<SettingsRow
			icon={icon}
			label={label}
		>
			<Switch
				label={label}
				checked={isChecked}
				onChange={onChange}
				disabled={disabled}
			/>
		</SettingsRow>
	)
}

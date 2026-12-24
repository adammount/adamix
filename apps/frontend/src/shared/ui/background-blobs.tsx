export function BackgroundBlobs() {
	return (
		<div
			aria-hidden='true'
			className='pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden md:block'
		>
			<div className='blob-1 absolute -left-[177rem] -top-[172rem] size-[700rem] rounded-full bg-glow-teal blur-[150rem]' />
			<div className='blob-2 absolute right-0 top-[88rem] size-[800rem] rounded-full bg-glow-blue blur-[180rem]' />
			<div className='blob-3 absolute -left-[123rem] top-[408rem] size-[500rem] rounded-full bg-accent/10 blur-[150rem]' />
		</div>
	)
}

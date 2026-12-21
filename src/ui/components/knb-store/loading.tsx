export function KnbStorefrontLoading() {
	return (
		<div aria-hidden="true" className="container-content animate-pulse py-10">
			<div className="h-8 w-56 rounded bg-secondary" />
			<div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
				{[0, 1, 2, 3].map((item) => (
					<div key={item}>
						<div className="aspect-[4/3] rounded-card bg-secondary" />
						<div className="mt-3 h-4 w-3/4 rounded bg-secondary" />
						<div className="mt-2 h-4 w-1/3 rounded bg-secondary" />
					</div>
				))}
			</div>
		</div>
	);
}

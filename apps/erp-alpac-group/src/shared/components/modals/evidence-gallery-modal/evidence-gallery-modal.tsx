import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Button, Modal, ScrollArea } from "@alpac/design-system";

export interface EvidenceImageItem {
	image_id?: string | null;
	image_url?: string | null;
}

export interface EvidenceGalleryTriggerProps {
	images: EvidenceImageItem[];
	galleryTitle: string;
	altPrefix?: string;
	onOpenChange?: (open: boolean) => void;
}

export function EvidenceGalleryTrigger({
	images,
	galleryTitle,
	altPrefix = "Evidencia",
	onOpenChange,
}: EvidenceGalleryTriggerProps) {
	const [isGalleryOpen, setIsGalleryOpen] = useState(false);
	const [previewImage, setPreviewImage] = useState<string | null>(null);

	const handleGalleryOpenChange = (open: boolean) => {
		setIsGalleryOpen(open);
		onOpenChange?.(open);
	};

	const validImages = images.filter((image) => Boolean(image.image_url));
	const count = validImages.length;

	return (
		<>
			<Button
				type="button"
				size="giant"
				icon={<ImageIcon size={18} />}
				label={count > 0 ? `Ver evidencias (${count})` : "Sin evidencias"}
				disabled={count === 0}
				onClick={() => handleGalleryOpenChange(true)}
				className="h-11! shrink-0 rounded-md! px-5! text-[15px]! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
			/>

			<Modal
				isOpen={isGalleryOpen}
				onClose={() => handleGalleryOpenChange(false)}
				title={galleryTitle}
				description={`${count} ${count === 1 ? "imagen adjunta" : "imágenes adjuntas"}`}
				size="4xl"
				panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
				contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
			>
				<div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />
				<ScrollArea contentClassName="pb-2">
					<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
						{validImages.map((image, index) => (
							<button
								key={image.image_id || `${image.image_url}-${index}`}
								type="button"
								onClick={() => setPreviewImage(image.image_url ?? null)}
								aria-label={`Ver evidencia ${index + 1}`}
								className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-alpac-primary-400 dark:border-neutral-600 dark:bg-neutral-800"
							>
								<img
									src={image.image_url ?? undefined}
									alt={`${altPrefix} ${index + 1}`}
									loading="lazy"
									className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
								/>
								<span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
									<ImageIcon size={13} aria-hidden />
									Ampliar
								</span>
							</button>
						))}
					</div>
				</ScrollArea>
			</Modal>

			<Modal
				isOpen={Boolean(previewImage)}
				onClose={() => setPreviewImage(null)}
				title="Vista previa de evidencia"
				size="3xl"
			>
				{previewImage ? (
					<div className="flex h-full max-h-[80vh] w-full items-center justify-center rounded-md bg-slate-100 p-2 dark:bg-black/50">
						<img
							src={previewImage}
							alt="Evidencia ampliada"
							className="max-h-full max-w-full object-contain drop-shadow-lg"
						/>
					</div>
				) : null}
			</Modal>
		</>
	);
}

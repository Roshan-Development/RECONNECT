import { useState, useCallback } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ZoomIn } from 'lucide-react';

interface ImageCropperModalProps {
    image: string;
    onCropComplete: (croppedImage: string) => void;
    onClose: () => void;
    open: boolean;
}

// Helper function to create cropped image
const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', (error) => reject(error));
        image.src = url;
    });

async function getCroppedImg(
    imageSrc: string,
    pixelCrop: Area
): Promise<string> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('No 2d context');
    }

    // Set canvas size to match the cropped area
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Draw the cropped image
    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
    );

    // Convert to base64
    return canvas.toDataURL('image/jpeg', 0.95);
}

export function ImageCropperModal({ image, onCropComplete, onClose, open }: ImageCropperModalProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    const onCropChange = useCallback((crop: { x: number; y: number }) => {
        setCrop(crop);
    }, []);

    const onZoomChange = useCallback((zoom: number) => {
        setZoom(zoom);
    }, []);

    const onCropCompleteCallback = useCallback(
        (_croppedArea: Area, croppedAreaPixels: Area) => {
            setCroppedAreaPixels(croppedAreaPixels);
        },
        []
    );

    const handleCrop = async () => {
        if (!croppedAreaPixels) return;

        try {
            const croppedImage = await getCroppedImg(image, croppedAreaPixels);
            onCropComplete(croppedImage);
            onClose();
        } catch (error) {
            console.error('Error cropping image:', error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl bg-background/95 border-border/10 text-foreground">
                <DialogHeader>
                    <DialogTitle className="text-foreground">Crop Your Profile Picture</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Cropper Area */}
                    <div className="relative h-96 bg-background rounded-lg overflow-hidden">
                        <Cropper
                            image={image}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}
                            cropShape="round"
                            showGrid={false}
                            onCropChange={onCropChange}
                            onZoomChange={onZoomChange}
                            onCropComplete={onCropCompleteCallback}
                            style={{
                                containerStyle: {
                                    backgroundColor: '#000',
                                },
                                cropAreaStyle: {
                                    border: '2px solid rgba(255, 255, 255, 0.5)',
                                },
                            }}
                        />
                    </div>

                    {/* Zoom Control */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <ZoomIn className="h-4 w-4 text-muted-foreground" />
                            <Slider
                                value={[zoom]}
                                min={1}
                                max={3}
                                step={0.1}
                                onValueChange={(value) => setZoom(value[0])}
                                className="flex-1"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                            Drag to reposition • Scroll to zoom
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 rounded-full border-border/10 text-muted-foreground hover:bg-card/5"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCrop}
                            className="flex-1 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            Crop Image
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

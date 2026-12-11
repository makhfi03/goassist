import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const Recenter = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        if (center) map.setView(center);
    }, [center, map]);
    return null;
}

const ClickHandler = ({ onSelect }) => {
    useMapEvents({
        click(e) {
            if (onSelect) {
                onSelect([Number(e.latlng.lng.toFixed(5)), Number(e.latlng.lat.toFixed(5))]);
            }
        },
    });
    return null;
}

const LeafletMap = ({
    center = [33.5731, -7.5898],
    zoom = 12,
    height = '320px',
    markers = [],
    radiusKm = null,
    onSelectPosition = null,
}) => {
    return (
        <MapContainer center={center} zoom={zoom} style={{ height, width: '100%', borderRadius: '8px' }}>
            <TileLayer
                attribution="&copy; OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Recenter center={center} />
            <ClickHandler onSelect={onSelectPosition} />

            {radiusKm && (
                <Circle center={center} radius={radiusKm * 1000} pathOptions={{ color: '#0d9488' }} />
            )}

            {markers.map((m, idx) => (
                <Marker key={idx} position={[m.lat, m.lng]}>
                    {m.label && <Popup>{m.label}</Popup>}
                </Marker>
            ))}
        </MapContainer>
    );
}

export default LeafletMap;
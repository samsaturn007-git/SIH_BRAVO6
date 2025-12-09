import { useState } from 'react';
import Map, { NavigationControl, FullscreenControl, ScaleControl, Marker, Popup as ReactMapGlPopup } from 'react-map-gl';

const Popup = ReactMapGlPopup as any;
import 'mapbox-gl/dist/mapbox-gl.css';
import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { LocationOn } from '@mui/icons-material';

const MAPBOX_TOKEN = 'REDACTED';

const MapContainer = styled(Box)(() => ({
    width: '100%',
    height: '100%',
    borderRadius: '16px',
    overflow: 'hidden',
    position: 'relative',
}));

const StyledPopup = styled(Box)(() => ({
    padding: '8px',
    color: '#0f172a', // Dark text for the white popup
}));

// Approximate Delhi NCR Center
const DELHI_CENTER = {
    latitude: 28.6139,
    longitude: 77.2090,
    zoom: 10
};

export function DelhiMapboxMap() {
    const [viewState, setViewState] = useState(DELHI_CENTER);
    const [selectedMarker, setSelectedMarker] = useState<{ lat: number, lng: number, name: string } | null>(null);

    // Example markers for key locations in Delhi NCR
    const markers = [
        { name: 'Connaught Place', lat: 28.6304, lng: 77.2177 },
        { name: 'India Gate', lat: 28.6129, lng: 77.2295 },
        { name: 'Red Fort', lat: 28.6562, lng: 77.2410 },
        { name: 'Gurugram (Cyber City)', lat: 28.4950, lng: 77.0895 },
        { name: 'Noida (Sector 18)', lat: 28.5708, lng: 77.3271 }
    ];

    return (
        <MapContainer>
            <Map
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                style={{ width: '100%', height: '100%' }}
                mapStyle="mapbox://styles/mapbox/dark-v11"
                mapboxAccessToken={MAPBOX_TOKEN}
            >
                <NavigationControl />
                <FullscreenControl />
                <ScaleControl />

                {markers.map((marker, index) => (
                    <Marker
                        key={index}
                        latitude={marker.lat}
                        longitude={marker.lng}
                        onClick={e => {
                            e.originalEvent.stopPropagation();
                            setSelectedMarker(marker);
                        }}
                    >
                        <LocationOn sx={{ color: '#d32f2f', fontSize: 30, cursor: 'pointer' }} />
                    </Marker>
                ))}

                {selectedMarker && (

                    <Popup
                        latitude={selectedMarker.lat}
                        longitude={selectedMarker.lng}
                        onClose={() => setSelectedMarker(null)}
                        closeOnClick={false}
                    >
                        <StyledPopup>
                            <Typography variant="subtitle2" fontWeight="bold">{selectedMarker.name}</Typography>
                            <Typography variant="caption">Delhi NCR Region</Typography>
                        </StyledPopup>
                    </Popup>
                )}
            </Map>
        </MapContainer>
    );
}

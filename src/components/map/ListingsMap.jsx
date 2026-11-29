import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, ExternalLink } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

// Safely get [lat, lng] array from property object
function getCoords(property) {
  if (property?.lat !== undefined && property?.lng !== undefined && !isNaN(Number(property.lat)) && !isNaN(Number(property.lng))) {
    return [Number(property.lat), Number(property.lng)];
  }
  if (property?.location && Array.isArray(property.location.coordinates) && property.location.coordinates.length >= 2) {
    const lat = Number(property.location.coordinates[1]);
    const lng = Number(property.location.coordinates[0]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return [lat, lng];
    }
  }
  return [34.0522, -118.2437]; // Default fallback center (LA)
}

// Custom Leaflet DivIcon for price label marker - auto sized to prevent truncation
function createPriceIcon(formattedPrice, isHovered, isSelected) {
  return L.divIcon({
    className: 'custom-price-marker-wrapper',
    html: `<div class="map-price-badge ${isHovered ? 'is-hovered' : ''} ${isSelected ? 'is-selected' : ''}">
      <span>${formattedPrice}</span>
    </div>`,
    iconSize: null, // Natural CSS auto width prevents cutting off INR or multi-digit prices
    iconAnchor: [38, 16],
    popupAnchor: [0, -22]
  });
}

// Auto fit map bounds based on active properties
function MapBoundsUpdater({ properties }) {
  const map = useMap();

  useEffect(() => {
    if (!properties || properties.length === 0) return;
    const points = properties
      .map(getCoords)
      .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));

    if (points.length > 0) {
      if (points.length === 1) {
        map.setView(points[0], 13);
      } else {
        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
      }
    }
  }, [properties, map]);

  return null;
}

// Controls active selection, camera flyTo, and opening popup
function MapController({ properties, selectedPropertyId, markerRefs }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedPropertyId || !properties || properties.length === 0) return;
    const targetProp = properties.find(p => (p._id || p.id) === selectedPropertyId);
    if (targetProp) {
      const coords = getCoords(targetProp);
      if (!isNaN(coords[0]) && !isNaN(coords[1])) {
        map.flyTo(coords, Math.max(map.getZoom(), 13), { duration: 0.8 });
        setTimeout(() => {
          const marker = markerRefs.current[selectedPropertyId];
          if (marker) {
            marker.openPopup();
          }
        }, 150);
      }
    }
  }, [selectedPropertyId, properties, map, markerRefs]);

  return null;
}

export default function ListingsMap({
  properties,
  hoveredPropertyId,
  selectedPropertyId,
  onSelectProperty,
  onHoverProperty
}) {
  const { formatPrice: formatCurrencyPrice, formatPriceCompact } = useCurrency();
  const markerRefs = useRef({});

  const defaultCenter = properties.length > 0 ? getCoords(properties[0]) : [34.0522, -118.2437];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', borderRadius: '16px', overflow: 'hidden', isolation: 'isolate', zIndex: 0 }}>
      <MapContainer
        center={defaultCenter}
        zoom={11}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBoundsUpdater properties={properties} />
        <MapController
          properties={properties}
          selectedPropertyId={selectedPropertyId}
          markerRefs={markerRefs}
        />

        {properties.map((property) => {
          const propId = property._id || property.id;
          const coords = getCoords(property);
          const isHovered = hoveredPropertyId === propId;
          const isSelected = selectedPropertyId === propId;
          
          const rawImage = (property.images && property.images[0]) || '';
          const mainImage = rawImage
            ? (rawImage.startsWith('http') ? rawImage : rawImage.startsWith('/uploads') ? 'http://localhost:5001' + rawImage : rawImage)
            : 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80';

          return (
            <Marker
              key={propId}
              ref={(el) => {
                if (el) markerRefs.current[propId] = el;
              }}
              position={coords}
              icon={createPriceIcon(formatPriceCompact(property.price), isHovered, isSelected)}
              eventHandlers={{
                click: () => onSelectProperty && onSelectProperty(propId),
                mouseover: () => onHoverProperty && onHoverProperty(propId),
                mouseout: () => onHoverProperty && onHoverProperty(null)
              }}
            >
              {/* Floating Preview Card on Marker Click */}
              <Popup closeButton={true} className="custom-map-popup">
                <div style={{ width: '240px', padding: '0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div
                    style={{
                      width: '100%',
                      height: '130px',
                      borderRadius: '12px 12px 0 0',
                      overflow: 'hidden',
                      position: 'relative',
                      backgroundColor: '#f1f5f9'
                    }}
                  >
                    <img
                      src={mainImage}
                      alt={property.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '8px',
                        left: '8px',
                        backgroundColor: 'rgba(18, 24, 36, 0.8)',
                        backdropFilter: 'blur(4px)',
                        color: '#ffffff',
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        textTransform: 'uppercase'
                      }}
                    >
                      For {property.type === 'sale' ? 'Sale' : 'Rent'}
                    </div>
                  </div>

                  <div style={{ padding: '6px 12px 12px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--primary, #c9a063)', letterSpacing: '-0.3px' }}>
                      {formatCurrencyPrice(property.price, property.type)}
                    </div>

                    <h4
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        lineHeight: '1.3',
                        color: 'var(--text-dark, #0f172a)',
                        margin: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {property.title}
                    </h4>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted, #64748b)' }}>
                      <MapPin size={13} style={{ color: 'var(--primary, #c9a063)', flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {[property.address?.street, property.address?.city, property.address?.country].filter(Boolean).join(', ')}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '11px',
                        color: '#475569',
                        fontWeight: 600,
                        borderTop: '1px solid var(--border, #e2e8f0)',
                        paddingTop: '6px',
                        marginTop: '2px'
                      }}
                    >
                      <span>{property.bedrooms || 0} Beds</span>
                      <span>{property.bathrooms || 0} Baths</span>
                      <span>{property.areaSqft ? property.areaSqft.toLocaleString() : 0} sqft</span>
                    </div>

                    <Link
                      to={`/properties/${propId}`}
                      style={{
                        marginTop: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        backgroundColor: 'var(--primary, #c9a063)',
                        color: '#ffffff',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        boxShadow: '0 2px 8px rgba(201, 160, 99, 0.3)'
                      }}
                    >
                      <span>View Full Details</span>
                      <ExternalLink size={13} />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

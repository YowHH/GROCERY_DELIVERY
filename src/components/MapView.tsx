'use client'

import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L, { LatLngExpression } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { motion } from 'motion/react'
import { LocateFixed } from 'lucide-react'

const markerIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/?size=100&id=beVc3VjvLIlA&format=png&color=000000',
    iconSize: [40, 40],
    iconAnchor: [20, 40]
})

const worldBounds: [[number, number], [number, number]] = [
    [-85, -180],
    [85, 180]
]

type Address = {
    fullName: string
    mobile: string
    city: string
    province: string
    pincode: string
    fullAddress: string
}

type Props = {
    position?: [number, number] | null
    setPosition?: (pos: [number, number]) => void
    setAddress: React.Dispatch<React.SetStateAction<Address>>
}

const DraggableMarker = ({
    position,
    setPosition
}: {
    position?: [number, number] | null
    setPosition?: (pos: [number, number]) => void
}) => {
    const map = useMap()

    useEffect(() => {
        if (position) {
            map.setView(position as LatLngExpression, 15, { animate: true })
        }
    }, [position, map])

    if (!position) return null

    return (
        <Marker
            icon={markerIcon}
            position={position}
            draggable={true}
            eventHandlers={{
                dragend: (e: L.LeafletEvent) => {
                    const marker = e.target as L.Marker
                    const { lat, lng } = marker.getLatLng()
                    setPosition?.([lat, lng])
                }
            }}
        />
    )
}

const MapView = ({ position, setPosition, setAddress }: Props) => {
    const center: [number, number] = position ?? [20, 0]
    const zoom = position ? 13 : 2

    // 每次挂载生成唯一 key，避免 HMR 复用旧 Leaflet 容器
    const [mapKey] = useState(() => `checkout-map-${Date.now()}-${Math.random()}`)

    useEffect(() => {
        const fetchAddress = async () => {
            if (!position) return

            try {
                const result = await axios.get(
                    `https://nominatim.openstreetmap.org/reverse?lat=${position[0]}&lon=${position[1]}&format=json&accept-language=en`
                )

                const data = result.data
                const addr = data.address || {}

                setAddress(prev => ({
                    ...prev,
                    fullAddress: data.display_name || prev.fullAddress || "",
                    city: addr.city || addr.town || addr.village || addr.county || prev.city || "",
                    province: addr.state || addr.region || prev.province || "",
                    pincode: addr.postcode || prev.pincode || ""
                }))
            } catch (error) {
                console.log(error)
            }
        }

        fetchAddress()
    }, [position, setAddress])

    const handleCurrentLocation = () => {
        if (!navigator.geolocation) return

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords
                setPosition?.([latitude, longitude])
            },
            (err) => {
                console.log("Geolocation error:", err)
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        )
    }

    return (
        <div className='relative w-full h-87.5 md:h-112.5 rounded-2xl overflow-hidden'>
            <MapContainer
                key={mapKey}
                center={center}
                zoom={zoom}
                minZoom={2}
                maxBounds={worldBounds}
                maxBoundsViscosity={1.0}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors &copy; CARTO'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=cb1_5mvu_2_593ef2f1e4fb219c320b926e"
                    subdomains={['a', 'b', 'c', 'd']}
                    noWrap={true}
                    maxNativeZoom={18}
                    maxZoom={19}
                />
                <DraggableMarker position={position} setPosition={setPosition} />
            </MapContainer>

            <motion.button
                type='button'
                whileTap={{ scale: 0.93 }}
                onClick={handleCurrentLocation}
                className='absolute bottom-4 right-4 z-[1000] bg-green-600 text-white shadow-lg rounded-full p-3 hover:bg-green-700 transition-all flex items-center justify-center'
            >
                <LocateFixed size={22} />
            </motion.button>
        </div>
    )
}

export default MapView
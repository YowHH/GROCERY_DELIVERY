'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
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

const MapView = ({ position, setPosition, setAddress }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<L.Map | null>(null)
    const markerRef = useRef<L.Marker | null>(null)

    const center: [number, number] = position ?? [20, 0]

    useEffect(() => {
        const el = containerRef.current
        if (!el) return

        el.innerHTML = ''
        delete (el as any)._leaflet_id

        const map = L.map(el, {
            center,
            zoom: position ? 13 : 2,
            minZoom: 2,
            maxBounds: worldBounds,
            maxBoundsViscosity: 1.0,
            scrollWheelZoom: true
        })

        L.tileLayer(
            'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=cb1_5mvu_2_593ef2f1e4fb219c320b926e',
            {
                attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
                subdomains: ['a', 'b', 'c', 'd'],
                noWrap: true,
                maxNativeZoom: 18,
                maxZoom: 19
            }
        ).addTo(map)

        mapRef.current = map

        const marker = L.marker(center, {
            draggable: true,
            icon: markerIcon
        }).addTo(map)

        marker.on('dragend', (e) => {
            const m = e.target as L.Marker
            const { lat, lng } = m.getLatLng()
            setPosition?.([lat, lng])
        })

        markerRef.current = marker

        return () => {
            if (markerRef.current) {
                map.removeLayer(markerRef.current)
                markerRef.current = null
            }
            map.remove()
            mapRef.current = null
            el.innerHTML = ''
            delete (el as any)._leaflet_id
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        const map = mapRef.current
        const marker = markerRef.current
        if (!map || !marker || !position) return

        map.setView(position, 15, { animate: true })
        marker.setLatLng(position)
    }, [position])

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
            <div ref={containerRef} className='w-full h-full' />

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
'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import northPoleImage from '../images/North_Pole.png';
import presentImage from '../images/present.png';
import santaImage from '../images/santa.png';

export default function SantaGlobe() {
  const globeEl = useRef(null);
  const [santaLocation, setSantaLocation] = useState('North Pole');
  const [currentStatus, setCurrentStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);

  const SANTA_ROUTE = [
    { lat: -41.2865, lng: 174.7762, name: "Wellington", presents: 125000, cookies: 45000 },
    { lat: -33.8688, lng: 151.2093, name: "Sydney", presents: 1850000, cookies: 720000 },
    { lat: 35.6762, lng: 139.6503, name: "Tokyo", presents: 3200000, cookies: 950000 },
    { lat: 39.9042, lng: 116.4074, name: "Beijing", presents: 5400000, cookies: 1800000 },
    { lat: 28.6139, lng: 77.2090, name: "New Delhi", presents: 4200000, cookies: 1200000 },
    { lat: 25.2048, lng: 55.2708, name: "Dubai", presents: 850000, cookies: 320000 },
    { lat: 55.7558, lng: 37.6173, name: "Moscow", presents: 2100000, cookies: 680000 },
    { lat: 52.5200, lng: 13.4050, name: "Berlin", presents: 980000, cookies: 385000 },
    { lat: 48.8566, lng: 2.3522, name: "Paris", presents: 1350000, cookies: 520000 },
    { lat: 51.5074, lng: -0.1278, name: "London", presents: 2400000, cookies: 890000 },
    { lat: 40.4168, lng: -3.7038, name: "Madrid", presents: 1100000, cookies: 425000 },
    { lat: -23.5505, lng: -46.6333, name: "São Paulo", presents: 3800000, cookies: 1100000 },
    { lat: 40.7128, lng: -74.0060, name: "New York", presents: 4500000, cookies: 1650000 },
    { lat: 34.0522, lng: -118.2437, name: "Los Angeles", presents: 2900000, cookies: 1200000 },
    { lat: 19.4326, lng: -99.1332, name: "Mexico City", presents: 3600000, cookies: 980000 },
    { lat: 64.2008, lng: -149.4937, name: "Fairbanks", presents: 42000, cookies: 18000 },
  ];

  const NORTH_POLE = { lat: 90, lng: 0 };

  const getDateStatus = () => {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();

    if (month === 11 && day === 24) return 'christmas-eve';
    if (month === 11 && (day === 22 || day === 23)) return 'reindeer-ready';
    if (month === 11 && day >= 17 && day <= 21) return 'travel-prep';
    if ((month === 10 && day >= 25) || (month === 11 && day <= 16)) return 'reading-wishlists';
    if (month >= 0 && month <= 10 && !(month === 10 && day >= 25)) return 'preparing-next-year';

    return 'resting';
  };

  useEffect(() => {
    if (!globeEl.current) return;

    const status = getDateStatus();
    setCurrentStatus(status);

    if (status !== 'christmas-eve') {
      setSantaLocation('North Pole');
    }

    let globe;
    let interval;

    import('globe.gl').then((GlobeModule) => {
      if (!globeEl.current) return;

      globe = GlobeModule.default()(globeEl.current)
        .globeImageUrl('//unpkg.com/three-globe/example/img/earth-night.jpg')
        .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
        .backgroundColor('rgba(0,0,0,0)')
        .atmosphereColor('#3b82f6')
        .atmosphereAltitude(0.2);

      const handleResize = () => {
        const container = globeEl.current?.parentElement;
        if (container && globe) {
          const width = Math.min(container.offsetWidth, 1000);
          const height = Math.min(width * 0.8, 600);
          globe.width(width).height(height);
        }
      };

      handleResize();
      window.addEventListener('resize', handleResize);

      const arcs = SANTA_ROUTE.map((loc, i) => ({
        startLat: loc.lat,
        startLng: loc.lng,
        endLat: SANTA_ROUTE[(i + 1) % SANTA_ROUTE.length].lat,
        endLng: SANTA_ROUTE[(i + 1) % SANTA_ROUTE.length].lng,
      }));

      globe.arcsData(arcs)
        .arcColor(() => 'rgba(59, 130, 246, 0.5)')
        .arcDashLength(0.5)
        .arcDashGap(0.2)
        .arcDashAnimateTime(2500)
        .arcStroke(0.6)
        .arcAltitude(0.1);

      const cityPoints = SANTA_ROUTE.map(city => ({
        lat: city.lat,
        lng: city.lng,
        size: 0.35,
        color: '#60a5fa',
        city: city.name,
        presents: city.presents.toLocaleString(),
        cookies: city.cookies.toLocaleString()
      }));

      globe.pointsData(cityPoints)
        .pointAltitude(0.01)
        .pointRadius('size')
        .pointColor('color')
        .pointLabel(d => `
          <div style="
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            padding: 12px 16px;
            border-radius: 8px;
            color: white;
            font-family: Arial, sans-serif;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(148, 163, 184, 0.2);
          ">
            <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #93c5fd;">${d.city}</div>
            <div style="font-size: 12px; color: #cbd5e1; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
              <img src="/images/present.png" style="width: 16px; height: 16px; object-fit: contain;" />
              Presents: ${d.presents}
            </div>
            <div style="font-size: 12px; color: #cbd5e1;">
              Cookies: ${d.cookies}
            </div>
          </div>
        `);

      if (status === 'christmas-eve') {
        const updatePosition = () => {
          const now = new Date();
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
          const progress = (now - startOfDay) / (1000 * 60 * 60 * 24);
          const index = Math.floor(progress * SANTA_ROUTE.length) % SANTA_ROUTE.length;
          const location = SANTA_ROUTE[index];

          setSantaLocation(location.name);

          globe.pointsData(cityPoints)
            .pointAltitude(0.01)
            .pointRadius('size')
            .pointColor('color')
            .pointLabel(d => `
              <div style="
                background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
                padding: 12px 16px;
                border-radius: 8px;
                color: white;
                font-family: Arial, sans-serif;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
                border: 1px solid rgba(148, 163, 184, 0.2);
              ">
                <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #93c5fd;">${d.city}</div>
                <div style="font-size: 12px; color: #cbd5e1; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                  <img src="/images/present.png" style="width: 16px; height: 16px; object-fit: contain;" />
                  Presents: ${d.presents}
                </div>
                <div style="font-size: 12px; color: #cbd5e1;">
                  Cookies: ${d.cookies}
                </div>
              </div>
            `);

          globe.htmlElementsData([{
            lat: location.lat,
            lng: location.lng,
            name: 'santa'
          }])
            .htmlLat('lat')
            .htmlLng('lng')
            .htmlAltitude(0.05)
            .htmlElement(d => {
              const el = document.createElement('div');
              el.innerHTML = `<img src="${santaImage.src}" style="width: 60px; height: 60px; pointer-events: auto; cursor: pointer;" alt="Santa" />`;
              el.style.pointerEvents = 'auto';
              el.title = 'SANTA IS HERE! - Delivering now at ' + location.name;
              return el;
            });

          globe.arcsData(arcs)
            .arcColor(() => 'rgba(239, 68, 68, 0.6)')
            .arcDashLength(0.4)
            .arcDashGap(0.15)
            .arcDashAnimateTime(1500)
            .arcStroke(0.7)
            .arcAltitude(0.12);
        };

        updatePosition();
        interval = setInterval(updatePosition, 3000);
      } else {
        let markerColor, markerLabel;

        if (status === 'reindeer-ready') {
          markerColor = '#f97316';
          markerLabel = 'Getting reindeer ready';
        } else if (status === 'travel-prep') {
          markerColor = '#f59e0b';
          markerLabel = 'Preparing for travel';
        } else if (status === 'reading-wishlists') {
          markerColor = '#eab308';
          markerLabel = 'Reading wishlists';
        } else if (status === 'preparing-next-year') {
          markerColor = '#22d3ee';
          markerLabel = 'Preparing for next year';
        } else {
          markerColor = '#60a5fa';
          markerLabel = 'Resting';
        }

        const allPoints = [
          ...cityPoints,
          {
            lat: NORTH_POLE.lat,
            lng: NORTH_POLE.lng,
            size: 0.8,
            color: markerColor,
            city: 'North Pole',
            presents: markerLabel,
            cookies: 'Workshop status: Active'
          }
        ];

        globe.pointsData(allPoints)
          .pointAltitude(d => d.city === 'North Pole' ? 0.03 : 0.01)
          .pointRadius('size')
          .pointColor('color')
          .pointLabel(d => `
            <div style="
              background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
              padding: 12px 16px;
              border-radius: 8px;
              color: white;
              font-family: Arial, sans-serif;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
              border: 1px solid rgba(148, 163, 184, 0.2);
            ">
              <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #93c5fd;">${d.city}</div>
              <div style="font-size: 12px; color: #cbd5e1; margin-bottom: 4px;">
                ${d.city === 'North Pole' ? 'Status: ' : 'Presents: '}${d.presents}
              </div>
              <div style="font-size: 12px; color: #cbd5e1;">
                ${d.city === 'North Pole' ? 'Workshop: ' : 'Cookies: '}${d.cookies}
              </div>
            </div>
          `);

        globe.htmlElementsData([{
          lat: NORTH_POLE.lat,
          lng: NORTH_POLE.lng
        }])
          .htmlLat('lat')
          .htmlLng('lng')
          .htmlAltitude(0.04)
          .htmlElement(() => {
            const el = document.createElement('img');
            el.src = santaImage.src;
            el.style.width = '40px';
            el.style.height = '40px';
            el.style.pointerEvents = 'none';
            return el;
          });

        globe.pointOfView({ lat: 90, lng: 0, altitude: 2 }, 1000);
      }

      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.5;

      globe.onPointHover((point) => {
        if (point) {
          globe.controls().autoRotate = false;
          globeEl.current.style.cursor = 'pointer';
        } else {
          globe.controls().autoRotate = true;
          globeEl.current.style.cursor = 'grab';
        }
      });

      globe.onPointClick((point) => {
        if (point.city === 'North Pole') {
          setModalContent({
            image: northPoleImage,
            title: 'The North Pole',
            subtitle: "Santa's home and workshop"
          });
          setShowModal(true);
        } else if (point.city) {
          setModalContent({
            image: presentImage,
            title: point.city,
            subtitle: `${point.presents} presents delivered • ${point.cookies} cookies eaten`
          });
          setShowModal(true);
        }
      });
    });

    return () => {
      if (interval) clearInterval(interval);
      if (globe) globe._destructor();
    };
  }, []);

  const getStatusText = () => {
    switch (currentStatus) {
      case 'christmas-eve':
        return 'Delivering presents';
      case 'reindeer-ready':
        return 'Getting reindeer ready';
      case 'travel-prep':
        return 'Preparing for travel';
      case 'reading-wishlists':
        return 'Reading wishlists';
      case 'preparing-next-year':
        return 'Preparing for next year';
      default:
        return 'Resting';
    }
  };

  const getStatusColor = () => {
    switch (currentStatus) {
      case 'christmas-eve':
        return 'text-red-500';
      case 'reindeer-ready':
        return 'text-orange-500';
      case 'travel-prep':
        return 'text-amber-500';
      case 'reading-wishlists':
        return 'text-yellow-500';
      case 'preparing-next-year':
        return 'text-cyan-400';
      default:
        return 'text-blue-400';
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base text-slate-400 mb-2 tracking-wider">Current Status</p>
              <p className={`text-4xl font-semibold tracking-wide ${getStatusColor()}`}>
                {getStatusText()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-base text-slate-400 mb-2 tracking-wider">Location</p>
              <p className="text-4xl font-semibold text-white tracking-wide">
                {santaLocation}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700/50">
          <div ref={globeEl} className="w-full" />
        </div>
      </div>

      {showModal && modalContent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowModal(false)}
        >
          <div
            className="relative max-w-3xl w-full mx-4 animate-in zoom-in duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute -top-4 -right-4 z-10 bg-white rounded-full p-2 hover:bg-slate-100 transition-colors shadow-lg"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={modalContent.image}
                alt={modalContent.title}
                className="w-full h-auto"
                priority
              />
              <div className="p-6 text-center bg-gradient-to-t from-slate-100">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{modalContent.title}</h3>
                <p className="text-slate-600">{modalContent.subtitle}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { LocationWithDetails, NomadEventWithDetails } from '../types/database.types';
import { NoticeBoardItem } from '../hooks/useNoticeBoard';
import { useRouter } from 'next/navigation';
import { MapPin, Calendar, User, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface MapViewProps {
  locations: LocationWithDetails[];
  noticeBoard?: NoticeBoardItem[];
  events?: NomadEventWithDetails[];
  hasActiveSearch?: boolean;
  searchCity?: string;
  searchCountry?: string;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} week${Math.floor(diffInDays / 7) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffInDays / 30)} month${Math.floor(diffInDays / 30) > 1 ? 's' : ''} ago`;
}

export default function MapView({ locations, noticeBoard = [], events = [], hasActiveSearch = false, searchCity = '', searchCountry = '' }: MapViewProps) {
  const router = useRouter();
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [hoveredLocation, setHoveredLocation] = useState<LocationWithDetails | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [imageLoaded, setImageLoaded] = useState<{[key: number]: boolean}>({});
  const [preloadedImages, setPreloadedImages] = useState<Set<string>>(new Set());
  const imageRefs = useRef<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!key) {
      setError('Google Maps API key not configured');
      setIsLoading(false);
      return;
    }

    const initMap = async () => {
      try {
        setOptions({
          key: key,
          v: 'weekly',
        });

        const { Map } = await importLibrary('maps') as google.maps.MapsLibrary;

        if (!mapRef.current) return;

        let initialCenter = { lat: 20, lng: 0 };
        let initialZoom = 2;

        if ('geolocation' in navigator) {
          try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0,
              });
            });

            initialCenter = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            setUserLocation(initialCenter);
            initialZoom = 12;
          } catch (geoError) {
            console.log('Geolocation not available, using default location');
          }
        }

        const map = new Map(mapRef.current, {
          center: initialCenter,
          zoom: initialZoom,
        });

        map.addListener('click', () => {
          setHoveredLocation(null);
        });

        googleMapRef.current = map;
        setIsLoading(false);
      } catch (err) {
        console.error('Error loading Google Maps:', err);
        setError('Failed to load Google Maps');
        setIsLoading(false);
      }
    };

    initMap();
  }, []);

  useEffect(() => {
    if (!googleMapRef.current || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
    }

    const starIcon = {
      path: 'M 12,2 L 15,9 L 22,9 L 17,14 L 19,21 L 12,17 L 5,21 L 7,14 L 2,9 L 9,9 Z',
      fillColor: '#FFD700',
      fillOpacity: 1,
      strokeColor: '#FFA500',
      strokeWeight: 2,
      scale: 1.5,
      anchor: new google.maps.Point(12, 12),
    };

    const marker = new google.maps.Marker({
      position: userLocation,
      map: googleMapRef.current,
      title: 'Your Location',
      icon: starIcon,
      zIndex: 10,
    });

    userMarkerRef.current = marker;
  }, [userLocation]);


  useEffect(() => {
    if (!googleMapRef.current || isLoading) return;

    const addMarkers = async () => {
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];

    const locationsWithCoords = locations.filter(
      (location) => {
        const hasValidLat = location.latitude !== null &&
                           typeof location.latitude === 'number' &&
                           !isNaN(location.latitude);
        const hasValidLng = location.longitude !== null &&
                           typeof location.longitude === 'number' &&
                           !isNaN(location.longitude);
        return hasValidLat && hasValidLng;
      }
    );

    console.log('MapView: Adding markers for', locationsWithCoords.length, 'locations');

    let shouldFitBounds = true;

    if (hasActiveSearch || searchCity || searchCountry) {
      console.log('MapView: Active search detected. Geocoding search query...');
      try {
        const geocoder = new google.maps.Geocoder();
        const searchQuery = searchCity && searchCountry
          ? `${searchCity}, ${searchCountry}`
          : searchCity || searchCountry || '';

        const result = await geocoder.geocode({ address: searchQuery });

        if (result.results && result.results.length > 0) {
          const location = result.results[0].geometry.location;
          console.log('MapView: Geocoded location:', location.lat(), location.lng());
          googleMapRef.current!.setCenter(location);
          googleMapRef.current!.setZoom(12);
          shouldFitBounds = false;
          console.log('MapView: Map centered on search location, zoom set to 12');

          const eventCount = events.filter(
            e => (e.type === 'in_person_meetup' || e.type === 'local_event') && e.latitude && e.longitude
          ).length;
          if (
            locationsWithCoords.length === 0 &&
            noticeBoard.filter(n => n.latitude && n.longitude).length === 0 &&
            eventCount === 0
          ) {
            console.log('MapView: No markers to add, returning early');
            return;
          }
        }
      } catch (error) {
        console.error('MapView: Geocoding error:', error);
      }
    }

    const eventCountTotal = events.filter(
      e => (e.type === 'in_person_meetup' || e.type === 'local_event') && e.latitude && e.longitude
    ).length;
    if (
      locationsWithCoords.length === 0 &&
      noticeBoard.filter(n => n.latitude && n.longitude).length === 0 &&
      eventCountTotal === 0
    ) {
      return;
    }

    const bounds = new google.maps.LatLngBounds();

    locationsWithCoords.forEach((location) => {
      const position = {
        lat: location.latitude!,
        lng: location.longitude!,
      };

      const pushpinIcon = {
        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
        fillColor: '#ef4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        scale: 1.5,
        anchor: new google.maps.Point(12, 22),
      };

      const marker = new google.maps.Marker({
        position,
        map: googleMapRef.current!,
        title: location.name,
        icon: pushpinIcon,
        zIndex: 15,
      });

      marker.addListener('click', () => {
        setHoveredLocation(location);
        setCurrentImageIndex(0);
        setImageLoaded({});
        if (location.images && location.images.length > 0) {
          location.images.forEach((imgUrl, index) => {
            if (!preloadedImages.has(imgUrl)) {
              const img = new Image();
              img.onload = () => {
                setPreloadedImages(prev => new Set([...prev, imgUrl]));
                setImageLoaded(prev => ({...prev, [index]: true}));
              };
              img.src = imgUrl;
            } else {
              setImageLoaded(prev => ({...prev, [index]: true}));
            }
          });
        }
      });

      marker.addListener('mouseover', () => {
        setHoveredLocation(location);
        setCurrentImageIndex(0);
        setImageLoaded({});
        if (location.images && location.images.length > 0) {
          location.images.forEach((imgUrl, index) => {
            if (!preloadedImages.has(imgUrl)) {
              const img = new Image();
              img.onload = () => {
                setPreloadedImages(prev => new Set([...prev, imgUrl]));
                setImageLoaded(prev => ({...prev, [index]: true}));
              };
              img.src = imgUrl;
            } else {
              setImageLoaded(prev => ({...prev, [index]: true}));
            }
          });
        }
      });

      markersRef.current.push(marker);
      bounds.extend(position);
    });

    const noticeBoardWithCoords = noticeBoard.filter(
      (notice) => notice.latitude !== null && notice.longitude !== null
    );

    noticeBoardWithCoords.forEach((notice) => {
      const position = {
        lat: notice.latitude!,
        lng: notice.longitude!,
      };

      const yellowSignPostIcon = {
        path: 'M 10 0 L 14 0 L 14 12 L 10 12 Z M 2 12 L 2 10 L 22 10 L 22 22 L 2 22 Z',
        fillColor: '#FBBF24',
        fillOpacity: 1,
        strokeColor: '#78350F',
        strokeWeight: 2.5,
        scale: 1.8,
        anchor: new google.maps.Point(12, 0),
        rotation: 10,
      };

      const marker = new google.maps.Marker({
        position,
        map: googleMapRef.current!,
        title: notice.title,
        icon: yellowSignPostIcon,
        zIndex: 20,
      });

      marker.addListener('click', () => {
        router.push(`/notice-board/${notice.id}`);
      });

      markersRef.current.push(marker);
      bounds.extend(position);
    });

    // Event pins: green pushpins for in-person meetups and local events with
    // valid coordinates. Online events have no physical place, so they're not
    // pinned. Click navigates to the event's detail page.
    const eventsWithCoords = events.filter(
      (event) =>
        (event.type === 'in_person_meetup' || event.type === 'local_event') &&
        event.latitude !== null &&
        event.longitude !== null &&
        typeof event.latitude === 'number' &&
        typeof event.longitude === 'number' &&
        !isNaN(event.latitude) &&
        !isNaN(event.longitude)
    );

    eventsWithCoords.forEach((event) => {
      const position = {
        lat: event.latitude!,
        lng: event.longitude!,
      };

      const eventPinIcon = {
        path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
        fillColor: '#10b981',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        scale: 1.5,
        anchor: new google.maps.Point(12, 22),
      };

      const startStr = new Date(event.start_at).toLocaleString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
      });
      const tooltip = `${event.title} • ${startStr}`;

      const marker = new google.maps.Marker({
        position,
        map: googleMapRef.current!,
        title: tooltip,
        icon: eventPinIcon,
        zIndex: 18,
      });

      marker.addListener('click', () => {
        router.push(`/events/${event.id}`);
      });

      markersRef.current.push(marker);
      bounds.extend(position);
    });

      if (shouldFitBounds && (locationsWithCoords.length > 0 || noticeBoardWithCoords.length > 0 || eventsWithCoords.length > 0)) {
        console.log('MapView: Fitting bounds for', locationsWithCoords.length, 'location(s),', noticeBoardWithCoords.length, 'notice(s),', eventsWithCoords.length, 'event(s)');
        googleMapRef.current!.fitBounds(bounds);

        google.maps.event.addListenerOnce(googleMapRef.current!, 'bounds_changed', () => {
          const zoom = googleMapRef.current!.getZoom();
          console.log('MapView: Bounds changed, current zoom:', zoom);
          if (zoom && zoom > 15) {
            console.log('MapView: Limiting zoom to 15');
            googleMapRef.current!.setZoom(15);
          }
        });
      } else if (!shouldFitBounds) {
        console.log('MapView: Skipping fitBounds because search location is already set');
      }
    };

    addMarkers();
  }, [locations, noticeBoard, events, isLoading, hasActiveSearch, searchCity, searchCountry]);

  const handleCardClick = () => {
    if (hoveredLocation) {
      router.push(`/notice/${hoveredLocation.id}`);
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hoveredLocation && hoveredLocation.images && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentImageIndex((prev) => (prev + 1) % hoveredLocation.images.length);
      setTimeout(() => setIsTransitioning(false), 50);
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hoveredLocation && hoveredLocation.images && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentImageIndex((prev) => (prev - 1 + hoveredLocation.images.length) % hoveredLocation.images.length);
      setTimeout(() => setIsTransitioning(false), 50);
    }
  };

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (!touchStart || !touchEnd || !hoveredLocation?.images || hoveredLocation.images.length <= 1 || isTransitioning) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe || isRightSwipe) {
      setIsTransitioning(true);
      if (isLeftSwipe) {
        setCurrentImageIndex((prev) => (prev + 1) % hoveredLocation.images.length);
      }
      if (isRightSwipe) {
        setCurrentImageIndex((prev) => (prev - 1 + hoveredLocation.images.length) % hoveredLocation.images.length);
      }
      setTimeout(() => setIsTransitioning(false), 50);
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-red-900/30 rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="relative w-full h-[300px] md:h-[400px] lg:h-[500px] bg-gradient-to-br from-gray-950 to-gray-900">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center px-4">
              <p className="text-red-400 text-lg">{error}</p>
              <p className="text-gray-500 text-sm mt-2">Please check your configuration</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-blue-900/30 rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm relative">
      <div className="relative w-full h-[300px] md:h-[400px] lg:h-[500px]">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-950 via-black to-gray-900 z-10">
            <div className="text-center">
              <div className="inline-block p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full mb-4">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-purple-500 rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-300 text-lg">Loading Map...</p>
            </div>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />

        {hoveredLocation && (
          <div
            className="fixed inset-x-2 top-4 bottom-4 md:absolute md:inset-x-auto md:bottom-4 md:top-auto md:left-1/2 md:-translate-x-1/2 z-[9999] pointer-events-auto md:w-auto flex items-center justify-center"
            style={{ transform: 'translate3d(0, 0, 0)' }}
          >
            <div
              className="w-full md:w-[420px] lg:w-[480px] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-purple-500/20 rounded-xl overflow-hidden hover:border-pink-500 hover:shadow-2xl hover:shadow-pink-500/30 transition-all duration-300 group backdrop-blur-sm relative md:max-h-[calc(100vh-8rem)]"
              style={{ transform: 'translate3d(0, 0, 0)' }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredLocation(null);
                }}
                className="absolute top-2 right-2 z-30 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition-all"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <div
                onClick={handleCardClick}
                className="cursor-pointer"
              >
              <div
                className="relative h-36 md:h-44 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                style={{ touchAction: 'pan-x' }}
              >
                {hoveredLocation.images && hoveredLocation.images.length > 0 ? (
                  <>
                    {!imageLoaded[currentImageIndex] && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-black z-10">
                        <div className="text-center">
                          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                          <p className="text-gray-400 text-xs">Loading image...</p>
                        </div>
                      </div>
                    )}
                    <img
                      src={hoveredLocation.images[currentImageIndex]}
                      alt={hoveredLocation.name}
                      className="w-full h-full object-cover pointer-events-none select-none"
                      draggable="false"
                      loading="eager"
                      decoding="async"
                      onLoad={() => setImageLoaded(prev => ({...prev, [currentImageIndex]: true}))}
                      style={{
                        WebkitUserSelect: 'none',
                        WebkitTouchCallout: 'none',
                        transform: 'translate3d(0, 0, 0)',
                        backfaceVisibility: 'hidden',
                        willChange: 'auto',
                        opacity: imageLoaded[currentImageIndex] ? 1 : 0,
                        transition: 'opacity 0.2s ease-in-out'
                      }}
                    />
                    {hoveredLocation.images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition-all items-center justify-center"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition-all items-center justify-center"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1">
                          {hoveredLocation.images.map((_, index) => (
                            <div
                              key={index}
                              className={`w-1.5 h-1.5 rounded-full transition-all ${
                                index === currentImageIndex ? 'bg-white w-3' : 'bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-gray-600 text-6xl opacity-50">🏖️</div>
                  </div>
                )}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  {hoveredLocation.categories.map((category, index) => {
                    const gradients = [
                      'from-blue-600 to-cyan-500',
                      'from-purple-600 to-pink-500',
                      'from-pink-600 to-rose-500',
                      'from-indigo-600 to-purple-500',
                    ];
                    const gradient = gradients[index % gradients.length];
                    return (
                      <span
                        key={index}
                        className={`px-3 py-1 bg-gradient-to-r ${gradient} text-white text-xs font-semibold rounded-full shadow-lg`}
                      >
                        {category.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 md:p-5">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-xs text-blue-400 italic flex items-center gap-1">
                    <span>💡</span>
                    <span>Click to see full details</span>
                  </p>
                </div>
                <h3 className="text-base md:text-lg font-semibold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:via-purple-400 group-hover:to-pink-400 transition-all duration-300 line-clamp-2">
                  {hoveredLocation.name}
                </h3>

                <div className="space-y-1.5">
                  <div className="flex items-center text-sm text-gray-400">
                    <MapPin className="w-4 h-4 mr-2 text-pink-500 flex-shrink-0" />
                    <span className="truncate">{hoveredLocation.address}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-400">
                      <Calendar className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" />
                      {formatRelativeTime(hoveredLocation.created_at)}
                    </div>
                  </div>

                  <div className="flex items-center text-sm text-gray-400 pt-1.5 border-t border-purple-500/20">
                    <User className="w-4 h-4 mr-2 text-purple-400 flex-shrink-0" />
                    <span className="truncate">
                      {hoveredLocation.profiles.username || hoveredLocation.profiles.email}
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

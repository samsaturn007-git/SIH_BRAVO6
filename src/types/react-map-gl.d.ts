declare module 'react-map-gl' {
  import { ReactNode, CSSProperties, MutableRefObject } from 'react';
  
  export interface ViewState {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch?: number;
    bearing?: number;
  }

  export interface MapProps {
    ref?: MutableRefObject<any>;
    children?: ReactNode;
    mapStyle?: string;
    mapboxAccessToken: string;
    style?: CSSProperties;
    attributionControl?: boolean;
    onMove?: (evt: any) => void;
    longitude?: number;
    latitude?: number;
    zoom?: number;
    pitch?: number;
    bearing?: number;
  }

  export interface MarkerProps {
    longitude: number;
    latitude: number;
    children?: ReactNode;
    onClick?: (e: any) => void;
  }

  export interface PopupProps {
    longitude: number;
    latitude: number;
    anchor?: string;
    closeButton?: boolean;
    closeOnClick?: boolean;
    className?: string;
    children?: ReactNode;
  }

  export interface LayerProps {
    id: string;
    type: string;
    paint?: any;
    filter?: any;
    minzoom?: number;
  }

  export interface SourceProps {
    id?: string;
    type: string;
    data?: any;
    children?: ReactNode;
  }

  export default function Map(props: MapProps): JSX.Element;
  export function Marker(props: MarkerProps): JSX.Element;
  export function Popup(props: PopupProps): JSX.Element;
  export function Layer(props: LayerProps): JSX.Element;
  export function Source(props: SourceProps): JSX.Element;
  export function NavigationControl(): JSX.Element;
  export function FullscreenControl(): JSX.Element;
  export function ScaleControl(): JSX.Element;
}

declare module 'mapbox-gl/dist/mapbox-gl.css';

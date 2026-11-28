/** Positions supplied by the host; the renderer does not calculate stars. */
export interface FixedStarMarker {readonly id:number; readonly longitude:number; readonly magnitude:number|null;}

export class TemaRender {
  public dataora: string;
  public as: number;
  public ds: number;
  public mc: number;
  public ic: number;
  public planets: any;
  public fixedStars?: readonly FixedStarMarker[];
  public ascendenze?: any;
  public sinodi?: any;
  public letture?: any;
  public fasiSinodiche: any;
  public fasiSinodicheLatitudinali: any;
  public lunazioniErmetiche: any;
  public astrologiaOraria: any;
  public orePlanetarie: any;
  public partiArabe: any;
  public houses: any;
  public australInversion: boolean;
}

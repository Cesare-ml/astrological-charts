import * as THREE from 'three';
import type {FixedStarMarker} from '../../models/tema-render.model';
import {layoutPlanetSymbols} from './planet-symbol-layout';

/** Render host-calculated positions; this layer performs no astronomy or contact calculation. */
export function createFixedStarRing(input:readonly FixedStarMarker[], asc:number, radius:number):THREE.Group {
  const group=new THREE.Group();
  group.userData.chartInteractionRole='fixed-stars';
  const stars:FixedStarMarker[]=[], ids=new Set<number>();
  // Bound both work and output, even for malformed host input.
  for(const star of input.slice(0,2048)) {
    if(!star || !Number.isSafeInteger(star.id) || star.id<1 || star.id>1_000_000 || ids.has(star.id) ||
      !Number.isFinite(star.longitude) || star.longitude<0 || star.longitude>=360 ||
      !(star.magnitude===null || Number.isFinite(star.magnitude) && star.magnitude>=-10 && star.magnitude<=20)) continue;
    ids.add(star.id);stars.push(star);
    if(stars.length===32) break;
  }
  if(!stars.length || !Number.isFinite(asc) || !Number.isFinite(radius) || radius<=0) return group;
  const longitudes:Record<string,number>={};
  for(const star of stars) longitudes[String(star.id)]=star.longitude;
  const layout=layoutPlanetSymbols(longitudes,Math.max(.1,radius-.12),radius+.04,.11,.11,false,90-asc,{maxAngularDisplacement:8});
  for(const star of stars) {
    const position=layout[String(star.id)];if(!position) continue;
    // Unknown magnitude has a neutral marker size, not a guessed magnitude.
    const size=star.magnitude===null ? .035 : Math.min(.065,Math.max(.022,.052-star.magnitude*.006));
    const material=new THREE.MeshBasicMaterial({color:0xe5b744,transparent:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(new THREE.CircleGeometry(size,24),material);
    const angle=(90-asc+position.displayDegree)*Math.PI/180;
    mesh.position.set(-Math.sin(angle)*position.radius,Math.cos(angle)*position.radius,.03);
    mesh.userData.fixedStarId=star.id;
    mesh.userData.trueLongitude=star.longitude;
    group.add(mesh);
  }
  return group;
}

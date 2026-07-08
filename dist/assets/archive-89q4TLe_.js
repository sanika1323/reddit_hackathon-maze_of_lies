import{M as h,O as Oe,B as Se,F as we,S as I,U as j,V as b,W as X,H as K,N as Ge,T as Ve,C as N,a as y,A as He,b as We,R as Qe,c as Xe,d as Ke,L as Ze,e as je,f as $e,g as xe,h as Ye,i as qe,j as Je,k as et,l as ye,m as tt,n as st,P as it,o as ot,p as at,q as rt,r as nt,s as lt,t as ht,u as d,v as G,w as U,x as g,y as ut,z as ct,D as Y,G as re,E as ft,I as dt,J as Pe,K as pt,Q as Ee,X as mt}from"./PointerLockControls-C5LkUddE.js";const Z={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class B{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const gt=new Oe(-1,1,1,-1,0,1);class vt extends Se{constructor(){super(),this.setAttribute("position",new we([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new we([0,2,0,0,2,0],2))}}const wt=new vt;class ne{constructor(e){this._mesh=new h(wt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,gt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Re extends B{constructor(e,i="tDiffuse"){super(),this.textureID=i,this.uniforms=null,this.material=null,e instanceof I?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=j.clone(e.uniforms),this.material=new I({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ne(this.material)}render(e,i,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Me extends B{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,s){const o=e.getContext(),a=e.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let r,n;this.inverse?(r=0,n=1):(r=1,n=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),a.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),a.buffers.stencil.setClear(n),a.buffers.stencil.setLocked(!0),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(o.EQUAL,1,4294967295),a.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),a.buffers.stencil.setLocked(!0)}}class Mt extends B{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class bt{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const s=e.getSize(new b);this._width=s.width,this._height=s.height,i=new X(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:K}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Re(Z),this.copyPass.material.blending=Ge,this.timer=new Ve}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const i=this.renderer.getRenderTarget();let s=!1;for(let o=0,a=this.passes.length;o<a;o++){const r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,s),r.needsSwap){if(s){const n=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(n.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(n.EQUAL,1,4294967295)}this.swapBuffers()}Me!==void 0&&(r instanceof Me?s=!0:r instanceof Mt&&(s=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new b);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const s=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(s,o),this.renderTarget2.setSize(s,o);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(s,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Tt extends B{constructor(e,i,s=null,o=null,a=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=s,this.clearColor=o,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new N}render(e,i,s){const o=e.autoClear;e.autoClear=!1;let a,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}}const _t={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new N(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class F extends B{constructor(e,i=1,s,o){super(),this.strength=i,this.radius=s,this.threshold=o,this.resolution=e!==void 0?new b(e.x,e.y):new b(256,256),this.clearColor=new N(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new X(a,r,{type:K}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let c=0;c<this.nMips;c++){const M=new X(a,r,{type:K});M.texture.name="UnrealBloomPass.h"+c,M.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(M);const T=new X(a,r,{type:K});T.texture.name="UnrealBloomPass.v"+c,T.texture.generateMipmaps=!1,this.renderTargetsVertical.push(T),a=Math.round(a/2),r=Math.round(r/2)}const n=_t;this.highPassUniforms=j.clone(n.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new I({uniforms:this.highPassUniforms,vertexShader:n.vertexShader,fragmentShader:n.fragmentShader}),this.separableBlurMaterials=[];const l=[6,10,14,18,22];a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let c=0;c<this.nMips;c++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[c])),this.separableBlurMaterials[c].uniforms.invSize.value=new b(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const p=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=p,this.bloomTintColors=[new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=j.clone(Z.uniforms),this.blendMaterial=new I({uniforms:this.copyUniforms,vertexShader:Z.vertexShader,fragmentShader:Z.fragmentShader,premultipliedAlpha:!0,blending:He,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new N,this._oldClearAlpha=1,this._basic=new We,this._fsQuad=new ne(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,i){let s=Math.round(e/2),o=Math.round(i/2);this.renderTargetBright.setSize(s,o);for(let a=0;a<this.nMips;a++)this.renderTargetsHorizontal[a].setSize(s,o),this.renderTargetsVertical[a].setSize(s,o),this.separableBlurMaterials[a].uniforms.invSize.value=new b(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2)}render(e,i,s,o,a){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=s.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let n=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=n.texture,this.separableBlurMaterials[l].uniforms.direction.value=F.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=F.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),n=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const i=[],s=e/3;for(let o=0;o<e;o++)i.push(.39894*Math.exp(-.5*o*o/(s*s))/s);return new I({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new b(.5,.5)},direction:{value:new b(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new I({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}F.BlurDirectionX=new b(1,0);F.BlurDirectionY=new b(0,1);const W={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class Ct extends B{constructor(){super(),this.isOutputPass=!0,this.uniforms=j.clone(W.uniforms),this.material=new Qe({name:W.name,uniforms:this.uniforms,vertexShader:W.vertexShader,fragmentShader:W.fragmentShader}),this._fsQuad=new ne(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,s){this.uniforms.tDiffuse.value=s.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Xe.getTransfer(this._outputColorSpace)===Ke&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Ze?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===je?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===$e?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===xe?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Ye?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===qe?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Je&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const St={name:"VignetteShader",uniforms:{tDiffuse:{value:null},offset:{value:1},darkness:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float offset;
		uniform float darkness;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			// Eskil's vignette

			vec4 texel = texture2D( tDiffuse, vUv );
			vec2 uv = ( vUv - vec2( 0.5 ) ) * vec2( offset );
			gl_FragColor = vec4( mix( texel.rgb, vec3( 1.0 - darkness ), dot( uv, uv ) ), texel.a );

		}`},q=(t,e,i,s=[1,1])=>{const o=document.createElement("canvas");o.width=t,o.height=e;const a=o.getContext("2d");i(a,t,e);const r=new et(o);return r.colorSpace=ye,r.wrapS=r.wrapT=tt,r.repeat.set(s[0],s[1]),r.anisotropy=4,r},v=(t,e)=>t+Math.random()*(e-t),xt=()=>q(512,512,(t,e,i)=>{t.fillStyle="#5a3d24",t.fillRect(0,0,e,i);const s=64,o=22;for(let a=0;a<i;a+=o){const r=a/o%2*(s/2);for(let n=-s;n<e;n+=s){const l=.8+Math.random()*.35;t.fillStyle=`rgb(${Math.floor(120*l)},${Math.floor(80*l)},${Math.floor(46*l)})`,t.fillRect(n+r+1,a+1,s-2,o-2),t.strokeStyle="rgba(30,18,8,0.5)",t.lineWidth=1;for(let p=0;p<3;p++){const c=a+v(3,o-3);t.beginPath(),t.moveTo(n+r,c),t.lineTo(n+r+s,c+v(-2,2)),t.stroke()}}}},[5,5]),yt=()=>q(256,256,(t,e,i)=>{t.fillStyle="#6d5334",t.fillRect(0,0,e,i);for(let s=0;s<e;s+=64)t.fillStyle=`rgb(${90+Math.floor(v(0,25))},68,42)`,t.fillRect(s+4,4,56,i-8),t.strokeStyle="rgba(30,20,10,0.6)",t.lineWidth=2,t.strokeRect(s+4,4,56,i-8);t.fillStyle="rgba(0,0,0,0.15)",t.fillRect(0,i-10,e,10)},[6,2]),Pt=(t="#3a3730")=>q(128,128,(e,i,s)=>{e.fillStyle=t,e.fillRect(0,0,i,s);for(let o=0;o<400;o++)e.fillStyle=`rgba(0,0,0,${v(.02,.07)})`,e.fillRect(v(0,i),v(0,s),v(1,3),v(1,3))},[4,4]),Et=()=>q(256,256,(t,e,i)=>{t.fillStyle="#d9cba2",t.fillRect(0,0,e,i),t.strokeStyle="rgba(70,90,120,0.5)",t.lineWidth=1;for(let s=0;s<30;s++)t.beginPath(),t.moveTo(v(0,e),v(0,i)),t.lineTo(v(0,e),v(0,i)),t.stroke();t.strokeStyle="#b3372f",t.lineWidth=2,t.beginPath(),t.arc(e*.6,i*.4,30,0,Math.PI*2),t.stroke()}),f=t=>document.getElementById(t),L=[],Q=.4,w=new st({antialias:!0,powerPreference:"high-performance"});w.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));w.setSize(window.innerWidth,window.innerHeight);w.outputColorSpace=ye;w.toneMapping=xe;w.toneMappingExposure=1.15;w.shadowMap.enabled=!0;w.shadowMap.type=it;w.debug.checkShaderErrors=!1;f("app").appendChild(w.domElement);const u=new ot;u.background=new N(1709070);u.fog=new at(1709070,.018);const m=new rt(72,innerWidth/innerHeight,.05,200);m.position.set(0,1.6,15.5);const A=new nt(m,w.domElement),R=new bt(w);R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));R.setSize(innerWidth,innerHeight);R.addPass(new Tt(u,m));const Rt=new F(new b(innerWidth,innerHeight),.55,.7,.78);R.addPass(Rt);const le=new Re(St);le.uniforms.offset.value=.95;le.uniforms.darkness.value=1.25;R.addPass(le);R.addPass(new Ct);u.add(new lt(16771268,2760726,.55));u.add(new ht(6969924,.4));const P={reds:[],redMats:[],cams:[],lamps:[]},J=(t,e)=>new d({map:t,roughness:.9,...e}),he=new d({color:5913378,roughness:.7,metalness:.05}),ee=new d({color:3942166,roughness:.75}),$=new d({color:12092987,roughness:.35,metalness:.85}),At=new d({color:7041400,roughness:.5,metalness:.7}),Ae=new d({color:15261896,roughness:1}),S=15,x=17,C=4.4,ue=new h(new G(S*2,x*2),J(xt(),{roughness:.75}));ue.rotation.x=-Math.PI/2;ue.receiveShadow=!0;u.add(ue);const ce=new h(new G(S*2,x*2),J(Pt("#2c261d")));ce.rotation.x=Math.PI/2;ce.position.y=C;u.add(ce);const Dt=J(yt()),te=(t,e,i,s)=>{const o=new h(new G(t,C),Dt);o.position.set(e,C/2,i),o.rotation.y=s,o.receiveShadow=!0,u.add(o)};te(S*2,0,x,Math.PI);te(S*2,0,-x,0);te(x*2,-S,0,Math.PI/2);te(x*2,S,0,-Math.PI/2);L.push({minX:-100,maxX:100,minZ:x-.3,maxZ:x+100});L.push({minX:-100,maxX:100,minZ:-x-100,maxZ:-x+.3});L.push({minX:-S-100,maxX:-S+.3,minZ:-100,maxZ:100});L.push({minX:S-.3,maxX:S+100,minZ:-100,maxZ:100});const V=(t,e,i,s)=>L.push({minX:t-i,maxX:t+i,minZ:e-s,maxZ:e+s}),be=[9187114,3104140,4029002,12092987,5913454,2837066,10246698,8006458],E=(t,e,i,s=3)=>{const o=new re;o.position.set(t,0,e),o.rotation.y=i;const a=s*1,r=3.3,n=.55,l=new h(new g(a,r,n),ee);l.position.y=r/2,l.castShadow=!0,o.add(l);for(const M of[1,-1])for(let T=0;T<5;T++){const pe=.4+T*.6,me=new h(new g(a-.1,.04,n-.06),he);me.position.set(0,pe,0),o.add(me);let se=-a/2+.12;for(;se<a/2-.12;){const ie=.06+Math.random()*.06,ge=.34+Math.random()*.14,Ne=new d({color:be[Math.random()*be.length|0],roughness:.85}),ve=new h(new g(ie,ge,n*.42),Ne);ve.position.set(se+ie/2,pe+ge/2+.02,M*(n*.22)),o.add(ve),se+=ie+.008}}u.add(o);const p=Math.abs(Math.cos(i))*(a/2)+Math.abs(Math.sin(i))*(n/2),c=Math.abs(Math.cos(i))*(n/2)+Math.abs(Math.sin(i))*(a/2);V(t,e,p,c)};for(const t of[-13,-9,9,13])E(-14.2,t,Math.PI/2,3),E(14.2,t,Math.PI/2,3);E(-6,6,0,4);E(6,6,0,4);E(-8,0,Math.PI/2,4);E(8,-1,Math.PI/2,4);E(-2,-5,0,4);E(-9.5,-12,0,5);E(-3.5,-12,0,3);const H=(t,e,i)=>{const s=new h(new U(.015,.015,1),ee);s.position.set(t,C-.5,e),u.add(s);const o=new h(new Pe(.42,.4,20,1,!0),new d({color:2760728,side:pt,roughness:.6,metalness:.4}));o.position.set(t,C-1,e),u.add(o);const a=new d({color:16773839,emissive:16764794,emissiveIntensity:i?2.4:1.2}),r=new h(new Y(.1,12,8),a);if(r.position.set(t,C-1.15,e),u.add(r),P.lamps.push(a),i){const n=new Ee(16766874,2.1,16,1.4);n.position.set(t,C-1.15,e),u.add(n)}};H(0,8,!0);H(-6,-2,!0);H(6,-9,!0);H(-8,-14,!1);H(8,-14,!1);const De=(t,e,i)=>{const s=new re;s.position.set(t,0,e),s.rotation.y=i;const o=new h(new g(1.6,.08,.8),he);o.position.y=.78,o.castShadow=!0,s.add(o);for(const[c,M]of[[-.7,-.32],[.7,-.32],[-.7,.32],[.7,.32]]){const T=new h(new g(.08,.78,.08),ee);T.position.set(c,.39,M),s.add(T)}const a=new h(new U(.09,.11,.05,16),$);a.position.set(.5,.84,0),s.add(a);const r=new h(new U(.02,.02,.28),$);r.position.set(.5,.98,0),s.add(r);const n=new d({color:1858618,emissive:3133562,emissiveIntensity:1.4,roughness:.5}),l=new h(new U(.16,.16,.12,20,1,!0),n);l.rotation.z=Math.PI/2,l.position.set(.5,1.12,0),s.add(l),P.lamps.push(n);for(let c=0;c<4;c++){const M=new h(new g(.3,.01,.4),Ae);M.position.set(-.4+Math.random()*.3,.83+c*.011,Math.random()*.2-.1),M.rotation.y=Math.random()*.4-.2,s.add(M)}const p=new h(new g(.4,.16,.34),new d({color:2237738,roughness:.6}));p.position.set(-.3,.9,.05),s.add(p),u.add(s),V(t,e,i?.45:.85,i?.85:.45)};De(-11,12,Math.PI/2);De(11,8,-Math.PI/2);const ke=new h(new U(1.5,1.5,.1,6),he);ke.position.set(0,.85,3);u.add(ke);V(0,3,1.5,1.5);const Ie=new h(new g(3.4,2,.08),new d({color:9071162,roughness:1}));Ie.position.set(0,2.4,-6.6);u.add(Ie);const z=[];for(let t=0;t<7;t++){const e=-1.3+t%4*.85,i=2.9-Math.floor(t/4)*.9,s=new h(new G(.5,.6),t%2?Ae:J(Et()));s.position.set(e,i,-6.55),s.rotation.z=Math.random()*.2-.1,u.add(s),z.push(new y(e,i,-6.53))}const kt=new ut({color:13777723});for(let t=0;t<z.length-1;t++){const e=new Se().setFromPoints([z[t],z[(t+3)%z.length]]);u.add(new ct(e,kt))}const fe=(t,e)=>{const i=new h(new U(.22,.16,.4,12),new d({color:8014378,roughness:.9}));i.position.set(t,.2,e),u.add(i);const s=new d({color:3107641,roughness:.8});for(let o=0;o<6;o++){const a=new h(new Pe(.08,.7,5),s);a.position.set(t+Math.cos(o)*.1,.7,e+Math.sin(o)*.1),a.rotation.set(Math.cos(o)*.4,o,Math.sin(o)*.4),u.add(a)}V(t,e,.3,.3)};fe(-13.5,15);fe(13.5,15);fe(13.5,-14);const Ue=new h(new Y(.3,20,16),new d({color:2841978,roughness:.5,metalness:.2}));Ue.position.set(-11,.98,12);u.add(Ue);for(let t=0;t<5;t++){const e=new h(new g(.6,.5,.5),new d({color:9073224,roughness:1}));e.position.set(12+Math.random()*1.5,.25+t%2*.5,13-t*.55),u.add(e)}const Fe=(t,e,i)=>{const s=new mt;s.position.set(t,C-.5,e),s.rotation.y=i;const o=new h(new g(.24,.2,.42),At);o.position.z=.3,s.add(o);const a=new d({color:3801088,emissive:16722474,emissiveIntensity:1}),r=new h(new Y(.03,8,6),a);r.position.set(.09,.06,.5),s.add(r),u.add(s),P.cams.push({p:s,b:i,d:a})};Fe(-14,16,-.8);Fe(14,16,.8);const It=(t,e)=>{const i=new d({color:3801088,emissive:16719390,emissiveIntensity:.8}),s=new h(new Y(.14,12,8,0,Math.PI*2,0,Math.PI/2),i);s.position.set(t,C-.2,e),u.add(s);const o=new Ee(16722450,.8,9,1.8);o.position.set(t,C-.5,e),u.add(o),P.reds.push(o),P.redMats.push(i)};It(0,-15.5);const Ut="5426",Ft=["DELACROIX","HALE","VOROS","OKONKWO","REYES"],de=[];[-8,-4,0,4,8].forEach((t,e)=>{const i=new re;i.position.set(t,0,-16.3);const s=new h(new g(1.6,3.1,.3),ee);s.position.y=1.55,i.add(s);const o=new h(new g(1.25,2.7,.16),new d({color:4862752,roughness:.6,metalness:.2}));o.position.set(0,1.4,.14),i.add(o);const a=new h(new ft(.13,.03,8,18),$);a.position.set(.42,1.35,.24),i.add(a);const r=e===2,n=new d({color:r?797210:2755596,emissive:r?3141754:16726072,emissiveIntensity:.9}),l=new h(new G(.16,.22),n);l.position.set(-.42,1.5,.24),i.add(l);const p=new h(new g(.95,.18,.03),$);p.position.set(0,2.35,.22),i.add(p),u.add(i),V(t,-16.3,.8,.35),de.push({x:t,z:-16.3,active:r,name:Ft[e],mat:n})});const Bt=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),_={};addEventListener("keydown",t=>{_[t.code]=!0,Bt.has(t.code)&&t.preventDefault(),t.code==="KeyE"&&ae&&!D&&Ot(ae)});addEventListener("keyup",t=>{_[t.code]=!1});const Te=(t,e)=>L.some(i=>t+Q>i.minX&&t-Q<i.maxX&&e+Q>i.minZ&&e-Q<i.maxZ),k=new y,oe=new y,Lt=new y(0,1,0);let ae=null,D=!1;function zt(){const t=m.position;let e=null,i=2.5;for(const o of de){const a=Math.hypot(t.x-o.x,t.z-o.z);a<i&&(i=a,e=o)}ae=e;const s=f("prompt");e&&!D?(s.style.display="block",s.textContent=`[E]  Examine door — ${e.name}   (scanner: ${e.active?"ACTIVE":"sealed"})`):s.style.display="none"}let _e;function Nt(t){const e=f("banner");e.textContent=t,e.style.display="block",clearTimeout(_e),_e=window.setTimeout(()=>e.style.display="none",2600)}function Ot(t){t.active?Gt():Nt(`DOOR SEALED — ${t.name}
Empty locker. No record here.`)}function Gt(){D=!0,A.unlock(),f("puzzle").style.display="flex",f("answer").value="",f("feedback").textContent="",setTimeout(()=>f("answer").focus(),50)}f("cancel").addEventListener("click",()=>{f("puzzle").style.display="none",D=!1,A.lock()});f("submit").addEventListener("click",Be);f("answer").addEventListener("keydown",t=>{t.code==="Enter"&&Be()});function Be(){(f("answer").value||"").trim()===Ut?(f("puzzle").style.display="none",f("win").style.display="flex",D=!0):(f("feedback").textContent="ACCESS DENIED — the digits do not fit the clues. Re-check.",f("answer").value="",f("answer").focus())}let O=!1;function Le(){O||A.isLocked||(O=!0,A.lock())}f("start").addEventListener("click",Le);window.__enterArchive=Le;A.addEventListener("lock",()=>{O=!1,console.log("[pointer lock] engaged — WASD/arrows should move now"),f("start").style.display="none",f("crosshair").style.display="block"});A.addEventListener("unlock",()=>{O=!1,console.log("[pointer lock] released"),D||(f("start").style.display="flex"),f("crosshair").style.display="none",f("prompt").style.display="none"});document.addEventListener("pointerlockerror",()=>{O=!1,console.error('[pointer lock] request DENIED by the browser — this is almost always because the page is running inside a sandboxed iframe without allow="pointer-lock", or is not served over https/localhost. Open the page directly in its own tab to fix this.')});addEventListener("resize",()=>{w.setSize(innerWidth,innerHeight),R.setSize(innerWidth,innerHeight),m.aspect=innerWidth/innerHeight,m.updateProjectionMatrix()});const Ce=new dt;function ze(){const t=Math.min(.05,Ce.getDelta()),e=Ce.getElapsedTime();if(A.isLocked&&!D){const s=(_.KeyW||_.ArrowUp?1:0)-(_.KeyS||_.ArrowDown?1:0),o=(_.KeyD||_.ArrowRight?1:0)-(_.KeyA||_.ArrowLeft?1:0);if(s||o){m.getWorldDirection(k),k.y=0,k.normalize(),oe.crossVectors(k,Lt).normalize();let a=k.x*s+oe.x*o,r=k.z*s+oe.z*o;const n=Math.hypot(a,r)||1,l=3.6*t,p=m.position.x+a/n*l,c=m.position.z+r/n*l;Te(p,m.position.z)||(m.position.x=p),Te(m.position.x,c)||(m.position.z=c)}m.position.y=1.6}zt();const i=.5+.5*Math.sin(e*2.1);P.reds.forEach((s,o)=>s.intensity=.5+i*1.1+Math.sin(e*6+o)*.1),P.redMats.forEach(s=>s.emissiveIntensity=.5+i),P.cams.forEach((s,o)=>{s.p.rotation.y=s.b+Math.sin(e*.5+o)*.5,s.d.emissiveIntensity=Math.sin(e*3+o)>0?1.3:.15}),P.lamps.forEach((s,o)=>s.emissiveIntensity=(s.emissive.g>.4?1.3:2)+Math.sin(e*8+o*3)*.12),de.forEach(s=>{s.active&&(s.mat.emissiveIntensity=.6+i*.6)}),R.render(t),requestAnimationFrame(ze)}ze();

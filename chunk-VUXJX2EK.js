import{G as h,Ga as y,W as v,a as p,b as g,i as w,l as _,pa as P,x as b}from"./chunk-VMPCJQSQ.js";var I=class o{supabase=y;async searchMenuItems(r){let e=r?String(r):"",{data:a,error:i}=await this.supabase.from("menu_items").select(`
        *,
        cafes!inner (
          id,
          name
        )
      `).or(`name.ilike.%${e}%,cafes.name.ilike.%${e}%`);if(i)throw console.error("Search error:",i),i;return a}async searchUsers(r){let e=r?String(r):"",{data:a,error:i}=await this.supabase.from("profiles").select("*").or(`username.ilike.%${e}%,display_name.ilike.%${e}%`).limit(20);if(i)throw i;return a}async getTrendingItems(){let{data:r,error:e}=await this.supabase.from("menu_items").select("*, cafes ( name )").eq("is_trending",!0).limit(4);if(e)throw e;return r}async getCafeDetails(r){let{data:e,error:a}=await this.supabase.from("cafes").select("*, menu_items (*)").eq("id",r).single();if(a)throw a;return e}async getItemDetails(r){let{data:e,error:a}=await this.supabase.from("menu_items").select(`
        *,
        cafes ( id, name ),
        reviews (
          *,
          profiles ( username, display_name, avatar_url )
        )
      `).eq("id",r).single();if(a)throw a;return e&&e.reviews&&e.reviews.sort((i,t)=>new Date(t.created_at).getTime()-new Date(i.created_at).getTime()),e}async getUserProfile(r){let{data:e,error:a}=await this.supabase.from("profiles").select(`
        *,
        fav1:menu_items!fav_1_id ( id, name, image_url, cafes (name) ),
        fav2:menu_items!fav_2_id ( id, name, image_url, cafes (name) ),
        fav3:menu_items!fav_3_id ( id, name, image_url, cafes (name) )
      `).eq("username",r).single();if(a)throw a;let{data:i,error:t}=await this.supabase.from("reviews").select("*, locations(city), menu_items (name, image_url, cafes(name))").eq("user_id",e.id).order("created_at",{ascending:!1});if(t)throw t;return{profile:e,reviews:i}}async uploadAvatar(r){let e=r.name.split(".").pop(),i=`${`${Date.now()}-${Math.floor(Math.random()*1e3)}.${e}`}`,{error:t}=await this.supabase.storage.from("avatars").upload(i,r);if(t)throw t;let{data:n}=this.supabase.storage.from("avatars").getPublicUrl(i);return n.publicUrl}async uploadReviewPhoto(r){if(!r)return null;let e=r.name.split(".").pop(),i=`${`${Date.now()}-${Math.random().toString(36).substring(2)}.${e}`}`,{error:t}=await this.supabase.storage.from("reviews").upload(i,r);if(t)throw t;let{data:n}=this.supabase.storage.from("reviews").getPublicUrl(i);return n.publicUrl}async createReview(r){let e=g(p({},r),{price:r.price?Number(r.price):null}),{error:a}=await this.supabase.from("reviews").insert(e);if(a)throw a}async deleteReview(r){let{error:e}=await this.supabase.from("reviews").delete().eq("id",r);if(e)throw e}async checkFollowStatus(r,e){let{data:a,error:i}=await this.supabase.from("follows").select("*").eq("follower_id",r).eq("following_id",e).maybeSingle();if(i)throw i;return!!a}async followUser(r,e){let{error:a}=await this.supabase.from("follows").insert({follower_id:r,following_id:e});if(a)throw a}async unfollowUser(r,e){let{error:a}=await this.supabase.from("follows").delete().eq("follower_id",r).eq("following_id",e);if(a)throw a}async searchFavorites(r){let e=r.toLowerCase(),a=e.split(/\s+/).filter(s=>s.length>1);if(a.length===0)return[];let i=a[0],t=a[a.length-1],n=[this.supabase.from("menu_items").select("id, name, image_url, cafes!inner(name)").ilike("name",`%${i}%`).limit(20),this.supabase.from("menu_items").select("id, name, image_url, cafes!inner(name)").ilike("cafes.name",`%${i}%`).limit(20)];a.length>1&&i!==t&&(n.push(this.supabase.from("menu_items").select("id, name, image_url, cafes!inner(name)").ilike("name",`%${t}%`).limit(20)),n.push(this.supabase.from("menu_items").select("id, name, image_url, cafes!inner(name)").ilike("cafes.name",`%${t}%`).limit(20)));let c=await Promise.all(n),l=new Map;return c.forEach(s=>{s.data&&s.data.forEach(m=>l.set(m.id,m))}),Array.from(l.values()).map(s=>{let d=`${s.cafes?.name||""} ${s.name}`.toLowerCase(),u=0;return a.forEach(k=>{d.includes(k)&&(u+=1)}),d.includes(e)&&(u+=5),{item:s,score:u}}).filter(s=>s.score>0).sort((s,m)=>m.score-s.score).map(s=>s.item).slice(0,10)}async getRecentReviews(r=5,e=0){let{data:a,error:i}=await this.supabase.from("reviews").select(`
        id,
        rating,
        caption,
        created_at,
        item_id,
        price,        
        image_url,    
        menu_items (
          name,
          image_url,  
          price,      
          cafe_id,
          cafes (
            id,
            name
          )
        ),
        profiles (
          username,
          display_name,
          avatar_url
        )
      `).order("created_at",{ascending:!1}).range(e,e+r-1);if(i)throw console.error("Supabase Query Error:",i),i;return a}async getFollowingReviews(r,e=5,a=0){let{data:i,error:t}=await this.supabase.from("follows").select("following_id").eq("follower_id",r);if(t)throw t;if(!i||i.length===0)return[];let n=i.map(f=>f.following_id),{data:c,error:l}=await this.supabase.from("reviews").select(`
        id,
        rating,
        caption,
        created_at,
        item_id,
        price,        
        image_url,    
        menu_items (
          name,
          image_url,  
          price,      
          cafe_id,
          cafes (
            id,
            name
          )
        ),
        profiles (
          username,
          display_name,
          avatar_url
        )
      `).in("user_id",n).order("created_at",{ascending:!1}).range(a,a+e-1);if(l)throw console.error("Supabase Query Error:",l),l;return c}static \u0275fac=function(e){return new(e||o)};static \u0275prov=w({token:o,factory:o.\u0275fac,providedIn:"root"})};var M=class o{el=_(b);localFallback="./tea.PNG";appFallback=P("");onError(){let r=this.appFallback()||this.localFallback;this.el.nativeElement.src.includes(this.localFallback)||(this.el.nativeElement.src=r)}static \u0275fac=function(e){return new(e||o)};static \u0275dir=h({type:o,selectors:[["img","appFallback",""]],hostBindings:function(e,a){e&1&&v("error",function(){return a.onError()})},inputs:{appFallback:[1,"appFallback"]}})};export{I as a,M as b};

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Product, Review } from '../types';
import { palette as c } from '../theme';
export function ProductCard({product,review}:{product:Product;review?:Review}){
 return <Pressable style={styles.card} onPress={()=>router.push({pathname:'/product/[id]',params:{id:product.id}})}>
  <View style={styles.image}><Text style={{fontSize:32}}>{product.emoji}</Text></View>
  <View style={{flex:1,gap:5}}><Text style={styles.name}>{product.name}</Text><Text style={styles.meta}>{product.brand} · {product.category}</Text><Text style={styles.rating}>{review?`★ Моя оценка: ${review.score}/10`:'Ещё не оценено'}</Text></View>
  <Ionicons name="chevron-forward" size={18} color={c.muted}/>
 </Pressable>;
}
const styles=StyleSheet.create({card:{backgroundColor:c.card,padding:14,borderRadius:18,flexDirection:'row',alignItems:'center',gap:12,marginBottom:10,borderWidth:1,borderColor:c.border},image:{width:66,height:66,backgroundColor:c.primarySoft,borderRadius:14,alignItems:'center',justifyContent:'center'},name:{fontSize:16,fontWeight:'700',color:c.text},meta:{fontSize:12,color:c.muted},rating:{fontSize:12,fontWeight:'600',color:c.primary}});

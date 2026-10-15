import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { ProductCard } from '../../src/components/ProductCard';
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c } from '../../src/theme';
export default function Search(){const [query,setQuery]=useState('');const {products,getReview}=useCatalog();const filtered=useMemo(()=>products.filter(p=>(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(query.toLowerCase().trim())),[products,query]);return <Screen><View style={styles.wrap}><Text style={styles.title}>Поиск</Text><TextInput style={styles.input} placeholder="Название, бренд или категория" placeholderTextColor={c.muted} value={query} onChangeText={setQuery}/><FlatList data={filtered} keyExtractor={item=>item.id} renderItem={({item})=><ProductCard product={item} review={getReview(item.id)}/>} ListEmptyComponent={<Text style={styles.empty}>Ничего не найдено. Добавь продукт через вкладку «Добавить».</Text>} keyboardShouldPersistTaps="handled"/></View></Screen>}
const styles=StyleSheet.create({wrap:{flex:1,padding:20},title:{fontSize:28,fontWeight:'800',color:c.text,marginBottom:20},input:{backgroundColor:c.card,borderWidth:1,borderColor:c.border,borderRadius:14,padding:15,marginBottom:18,color:c.text},empty:{color:c.muted,lineHeight:22}});

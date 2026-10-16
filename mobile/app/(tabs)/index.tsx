import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { ProductCard } from '../../src/components/ProductCard';
import ApiTest from "../../src/components/ApiTest";
import { useCatalog } from '../../src/context/CatalogContext';
import { palette as c } from '../../src/theme';
export default function Home(){const {products,getReview,reviews}=useCatalog();return <Screen><ScrollView contentContainerStyle={styles.wrap}>
<Text style={styles.title}>RateSpace ⭐</Text><Text style={styles.subtitle}>Оценивай продукты и сохраняй впечатления</Text>
<Pressable onPress={()=>router.push('/search')} style={styles.search}><Text style={{color:c.muted}}>⌕  Найти продукт или бренд...</Text></Pressable>
<View style={styles.banner}><Text style={styles.bannerTitle}>Твои вкусы — твой рейтинг</Text><Text style={styles.bannerText}>Уже оценено: {reviews.length} · Продуктов: {products.length}</Text></View>
<Text style={styles.heading}>Каталог продуктов</Text>

{products.map((product) => (
  <ProductCard
    key={product.id}
    product={product}
    review={getReview(product.id)}
  />
))}

<ApiTest />
</ScrollView></Screen>}
const styles=StyleSheet.create({wrap:{padding:20,paddingBottom:40},title:{fontSize:30,fontWeight:'800',color:c.text,marginTop:10},subtitle:{color:c.muted,marginTop:6,marginBottom:24},search:{padding:18,borderRadius:16,backgroundColor:c.card,borderColor:c.border,borderWidth:1,marginBottom:18},banner:{backgroundColor:c.primarySoft,padding:22,borderRadius:20,marginBottom:26},bannerTitle:{fontSize:19,fontWeight:'700',color:c.primary},bannerText:{marginTop:8,color:c.text},heading:{fontSize:21,fontWeight:'800',color:c.text,marginBottom:14}});

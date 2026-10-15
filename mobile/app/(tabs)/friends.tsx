import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { palette as c } from '../../src/theme';
export default function Friends(){return <Screen><View style={styles.wrap}><Text style={styles.title}>Друзья</Text><View style={styles.card}><Text style={{fontSize:40,marginBottom:12}}>👥</Text><Text style={styles.heading}>Оценки друзей</Text><Text style={styles.text}>Здесь появятся друзья, их отзывы и совпадения оценок. Подключим после авторизации и базы данных.</Text></View></View></Screen>}
const styles=StyleSheet.create({wrap:{padding:20},title:{fontSize:28,fontWeight:'800',color:c.text,marginBottom:30},card:{backgroundColor:c.card,borderRadius:20,padding:24,alignItems:'center'},heading:{fontSize:19,fontWeight:'700',color:c.text},text:{textAlign:'center',color:c.muted,lineHeight:23,marginTop:10}});

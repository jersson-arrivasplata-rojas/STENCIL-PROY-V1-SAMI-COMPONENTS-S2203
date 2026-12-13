import { Component, h, Prop, Watch } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { IListGroup } from '../../lists/interfaces/list-group.interface';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-popover`.
 */
@Component({
  tag: 'sami-dropdown',
  styleUrl: 'dropdown.scss'
})
export class Dropdown {
  componentWillLoad() {
    warnDeprecated('sami-dropdown', 'sami-popover');
  }

  /** Muestra un borde decorativo sobre el desplegable. */
  @Prop() border?: boolean = false;

  /** Texto del encabezado (reservado; no se renderiza actualmente). */
  @Prop() text: string = "";
  /** Ancho del desplegable (reservado; no se renderiza actualmente). */
  @Prop() width: string = "";
  /** Desplazamiento derecho del contenido (valor CSS de `right`). */
  @Prop() right: string = "";
  /** Grupos de la lista, como array o JSON. */
  @Prop({ mutable: true }) data: string | Array<IListGroup>;
  @Watch('data')
  parseListGroupData(newValue) {
    if (newValue && Array.isArray(newValue)) {
      this.data = newValue;
    } else if (newValue && typeof newValue === "string") {
      this.data = JSON.parse(newValue);
    }
  }

  private getListGroup(): Array<IListGroup> {
    if (Array.isArray(this.data)) {
      return this.data;
    }
    return JSON.parse(this.data);
  }
  private getContentStyles() {
    const styles = Object.assign({});
    (this.right) ? styles.right = this.right : delete styles.right;
    return styles;
  }
  /*private getAttrHyperLink() {
    const styles = Object.assign({});
    (this.width) ? styles.width = this.width : delete styles.width;

    return styles;
  }*/
  render() {
    //{this.cardTag ? <sami-card-tag text={this.text}></sami-card-tag>: (this.cardTag as HTMLElement)}
    // display="grid" 
    //width={this.width} 

    // <sami-hyperlink class="sami-dropdown___header" text={this.text} url="javascript:void(0)" target="_self"></sami-hyperlink>
    return (

      <div class={'sami-dropdown'}>
        {
          this.border ? <div class='sami-dropdown___border'></div> : []
        }
       
        {
          (this.data) ? (
            <div class="sami-dropdown___content" style={this.getContentStyles()}>
              <sami-list-group
                mode="action"
                flush
                dense
                items={this.getListGroup().map((g, i) => ({ id: g.identify || String(i), label: g.text, href: g.url }))}
                onSamiSelect={(ev: CustomEvent<{ id: string }>) => {
                  const g = this.getListGroup().find((x, i) => (x.identify || String(i)) === ev.detail.id);
                  if (g && g.fnClick) g.fnClick();
                }}
              ></sami-list-group>
            </div>
          ) : []
        }
      </div>
    );
  }

}
